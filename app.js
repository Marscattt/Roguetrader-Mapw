(() => {
  "use strict";

  const data = window.KORONUS_MAP_DATA;
  if (!data || !Array.isArray(data.systems)) {
    const loading = document.getElementById("loadingScreen");
    if (loading) loading.textContent = document.documentElement.lang === "en" ? "Map data failed to load" : "地图数据加载失败";
    return;
  }

  const canvas = document.getElementById("mapCanvas");
  const ctx = canvas.getContext("2d");
  const stage = document.getElementById("mapStage");
  const sidebar = document.getElementById("sidebar");
  const detailPanel = document.getElementById("detailPanel");
  const systemList = document.getElementById("systemList");
  const searchInput = document.getElementById("searchInput");
  const tooltip = document.getElementById("mapTooltip");
  const loadingScreen = document.getElementById("loadingScreen");
  const visibleCount = document.getElementById("visibleCount");
  const scaleReadout = document.getElementById("scaleReadout");
  const routesToggle = document.getElementById("routesToggle");
  const labelsToggle = document.getElementById("labelsToggle");
  const systemCount = document.getElementById("systemCount");

  const imageWidth = data.meta.image.webWidth;
  const imageHeight = data.meta.image.webHeight;
  const coordinateScale = imageWidth / data.meta.image.width;
  const content = {
    x: data.meta.image.uMin * imageWidth,
    y: (1 - data.meta.image.vMax) * imageHeight,
    width: (data.meta.image.uMax - data.meta.image.uMin) * imageWidth,
    height: (data.meta.image.vMax - data.meta.image.vMin) * imageHeight,
  };

  // 莱卡德 / 科摩罗 native 上是 storyLocation + 一张剧情地图，之前单点会直接
  // 打开地图。这里把它们补成星系记录（同时注入 location 数据），让它们和普通
  // 星系一样：单击选中并显示右侧详情，双击进入星系内地图。
  const STORY_SYSTEM_DEFS = {
    rykad: { systemId: "furibundus", dx: -900, dy: 40 },
    commorragh: { systemId: "atlassian-reach-explorationsystem6", dx: -70, dy: -700 },
    // 虚空舰没有对应星域星系，是地图边缘的独立入口；只为它补一个可选中、
    // 可进入的剧情星系记录，不占地图上的普通星系圆点。
    voidship: { edge: true },
    // 虚空之影也是边缘独立入口：和虚空舰一样走「悬浮框 + 点击弹框 + 双击进入」，
    // 只是它没有星系内天体这一层，弹框里列的是自己的章节地图。
    dlc1: { edge: true },
    // 亡者行军是 DLC4 的独立剧情入口。原生场景里它有一个 Hidden 的
    // BlueprintSectorMapPointStarSystem(DLC4_Processional)，这里按该点的
    // world (8.164, 0, -9.588) → 8192 贴图坐标 (2424.28, 2164.06) 钉到大地图上，
    // 不再堆在屏幕边缘。
    dlc4: { mapPoint: { px: 2424.28, py: 2164.06 } },
  };
  const EDGE_STORY_SYSTEMS = [];
  // 独立入口在游戏里没有「星系内天体」层，弹框里改列它自己的章节地图：
  // 同一地点在不同章节有多个版本时按地图名归并成一条。
  function storyPlaceNodes(story) {
    if (!story || !story.chapter) return [];
    const groups = new Map();
    for (const map of (window.KORONUS_LOCATION_DATA?.maps || [])) {
      if (!map || map.chapter !== story.chapter || map.category !== "story") continue;
      const key = (map.name && (map.name.zh || map.name.en)) || map.id;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(map);
    }
    return [...groups.values()].map((maps) => ({
      id: `story-place-${story.id}-${maps[0].id}`,
      type: "planet",
      name: maps[0].name,
      landings: maps.map((map) => ({ mapId: map.id, name: mapName(map) })),
    }));
  }
  (function buildStorySystems() {
    const loc = window.KORONUS_LOCATION_DATA;
    if (!loc || !Array.isArray(loc.systems) || !Array.isArray(loc.storyLocations)) return;
    for (const [id, def] of Object.entries(STORY_SYSTEM_DEFS)) {
      if (data.systems.some((system) => system.id === id)) continue;
      const story = loc.storyLocations.find((entry) => entry && entry.id === id);
      const base = def.edge || def.mapPoint ? null : data.systems.find((system) => system && system.id === def.systemId);
      if (!story || (!def.edge && !def.mapPoint && !base)) continue;
      const map = (loc.maps || []).find((entry) => entry && entry.id === story.mapId) || {};
      const rawNodes = Array.isArray(map.nodes) ? map.nodes.filter((node) => node && typeof node === "object") : [];
      const sublocations = Array.isArray(story.sublocations) ? story.sublocations : [];
      // 莱卡德：真实星系里有 6 个天体，剧情数据里的 sublocation 是降落后进去的
      // 内部区域（街道、星港、大厅……），不能当成天体摆到星图上，否则星球名会
      // 变成“上层街道”之类，真正的星球反而消失。这里按原生蓝图的天体铺开，
      // 再把内部区域挂到对应天体下面。
      const RYKAD_PLANET_OF = {
        "the-upperway": "rykad-habitable3",
        starport: "rykad-habitable3",
        "command-centre": "rykad-habitable3",
        "electrodynamic-cenobium": "rykad-habitable3",
        "rykadi-philia": "rykad-planetoid7",
        "eurac-v": "rykad-navis-station",
      };
      const mapById = new Map((loc.maps || []).map((entry) => [entry && entry.id, entry]));
      let nodes;
      if (id === "rykad" && rawNodes.length) {
        nodes = rawNodes
          .filter((node) => node.id !== "rykad-anomaly")
          .map((node) => ({
            id: node.id,
            type: node.type || "planet",
            name: node.name,
            internalName: node.internalName,
            px: node.px,
            py: node.py,
            // 星图上的调查事件与空间战利品（黑暗灵族残骸等）直接来自地图记录，
            // 之前只挑了名称和坐标，导致 detail 里既没有事件也没有箱子内容。
            triggerKind: node.triggerKind,
            items: Array.isArray(node.items) ? node.items : [],
            events: Array.isArray(node.events) ? node.events : [],
            resources: Array.isArray(node.resources) ? node.resources : [],
            source: node.source,
            hidden: node.hidden === true,
            sublocations: [],
            landings: [],
          }));
        const planetById = new Map(nodes.map((node) => [node.id, node]));
        for (const sub of sublocations) {
          const target = planetById.get(RYKAD_PLANET_OF[sub.id]);
          if (!target) continue;
          target.sublocations.push(sub);
          for (const mapId of (Array.isArray(sub.mapIds) ? sub.mapIds : [])) {
            const landing = mapById.get(mapId) || {};
            target.landings.push({
              mapId,
              name: landing.entryLabel || landing.name || sub.name,
            });
          }
        }
      } else if (id === "dlc4" && window.KORONUS_DLC4_STARMAP) {
        // 亡者行军在 native 里是 BlueprintSectorMapPointStarSystem(IsFakeSystem)，
        // 点进去打开的是 ProcessionalGlobalMap 专用场景，不是普通星系视图。
        // 这里直接用该场景的 58 个 ProcessionalMapObject 与 97 条 RouteView，
        // 坐标由场景面片的 world→贴图映射换算，节点/航线都照搬原生布局。
        nodes = [];
      } else {
        nodes = sublocations.length ? sublocations.map((sub, index) => {
          const ref = rawNodes[index % Math.max(1, rawNodes.length)] || {};
          return {
            id: sub.id,
            type: "planet",
            name: sub.name,
            px: Number.isFinite(ref.px) ? ref.px : 100 + (index % 3) * 220,
            py: Number.isFinite(ref.py) ? ref.py : 160 + Math.floor(index / 3) * 220,
            sublocations: [sub],
            landings: (Array.isArray(sub.mapIds) ? sub.mapIds : []).map((mapId) => ({ mapId, name: sub.name })),
          };
        }) : storyPlaceNodes(story);
      }
      const star = id === "dlc4" ? window.KORONUS_DLC4_STARMAP : null;
      if (star) nodes = star.nodes;
      const system = {
        id,
        name: (story.name && (story.name.zh || story.name.en)) || id,
        nameZh: story.name && story.name.zh,
        nameEn: story.name && story.name.en,
        internalName: id,
        dlc: null,
        hidden: false,
        px: def.edge ? 0 : def.mapPoint ? def.mapPoint.px : base.px + def.dx,
        py: def.edge ? 0 : def.mapPoint ? def.mapPoint.py : base.py + def.dy,
        image: (star && star.image) || map.image || "",
        width: (star && star.width) || map.width,
        height: (star && star.height) || map.height,
        webWidth: (star && star.webWidth) || map.webWidth,
        webHeight: (star && star.webHeight) || map.webHeight,
        content: (star && star.content) || map.content,
        nodes,
        routes: star ? star.routes : undefined,
        storyId: id,
        // 亡者行军的 17 张登陆图在 native 里没有 systemId，星图侧栏靠这份清单列全。
        mapIds: id === "dlc4"
          ? (loc.maps || []).filter((item) => String(item && item.id).startsWith("dlc4-")).map((item) => item.id)
          : undefined,
      };
      if (def.edge || def.mapPoint) EDGE_STORY_SYSTEMS.push(system);
      else data.systems.push(system);
      loc.systems.push(system);
    }
  })();

  const allSystems = [...data.systems, ...EDGE_STORY_SYSTEMS];
  const systemsById = new Map(allSystems.map((system) => [system.id, system]));
  const connectionsBySystem = new Map(allSystems.map((system) => [system.id, []]));
  for (const route of data.routes) {
    if (!connectionsBySystem.has(route.from) || !connectionsBySystem.has(route.to)) continue;
    connectionsBySystem.get(route.from).push(route.to);
    connectionsBySystem.get(route.to).push(route.from);
  }
  for (const connections of connectionsBySystem.values()) {
    connections.sort((a, b) => systemsById.get(a).name.localeCompare(systemsById.get(b).name));
  }

  // DLC3 systems and the 6 colony systems. Note: game data leaves `dlc` null on
  // dlc3-sys17/18/19, so detection must use this id whitelist, not system.dlc.
  const DLC3_SYSTEM_IDS = new Set(["dlc3-sys17", "dlc3-sys18", "dlc3-sys19"]);
  const DLC3_NAME_PREFIX = { zh: "DLC3 - ", en: "DLC3 - " };
  // DLC4 目前只有一个「亡者行军」独立剧情入口（storyLocations.id === "dlc4"）：
  // native 里既没有 dlc 字段，也没有对应星图星系，只能按 id / chapter 归类，
  // 否则筛选开关会把它算进「本体内容」。
  const DLC4_IDS = new Set(["dlc4"]);
  // DLC1 同样只在剧情入口里有一条（storyLocations.id === "dlc1"，chapter "DLC1"）。
  const DLC1_IDS = new Set(["dlc1"]);
  function systemDlcId(system) {
    if (!system) return "base";
    if (DLC4_IDS.has(system.id)) return "DLC4";
    if (DLC3_SYSTEM_IDS.has(system.id)) return "DLC3";
    return system.dlc || "base";
  }
  function storyDlcId(location) {
    if (!location) return "base";
    if (location.dlc) return location.dlc;
    if (DLC4_IDS.has(location.id) || location.chapter === "DLC4") return "DLC4";
    if (DLC1_IDS.has(location.id) || location.chapter === "DLC1") return "DLC1";
    return "base";
  }
  const COLONY_SYSTEM_IDS = new Set([
    "trinnitos", "mundus-valancius-dargonus", "cranach-forgeworld",
    "telikos-epsilon-agriworld", "mortus-acies-penalworld", "dlc3-sys17",
  ]);
  // System marker colours, derived from native location data:
  //   red   = has a landing site (map.category === "landing")
  //   blue  = has a "?" event (no native field; manual whitelist below)
  //   purple= Furibundus (怒焰星系), unique native id.
  // "?" investigation events = BlueprintPointOfInterestBookEvent, mapped from
  // BlueprintStarSystemMap.PointsForResearchProgress[].Poi. 26 systems in the
  // current sector map have at least one story investigation point.
  // Generated from native BlueprintStarSystemMap.PointsForResearchProgress;
  // every system with at least one investigative POI, including story-only ones.
  const MYSTERY_SYSTEM_IDS = new Set(Object.keys(window.KORONUS_INVESTIGATION_SYSTEMS || {}));
  // Systems with at least one confirmed space-combat node (direct or story entry).
  // The space-combat bundle is loaded before app.js in index.html.
  const SPACE_BATTLE_SYSTEM_IDS = new Set(
    Object.keys(window.KORONUS_SPACE_COMBATS?.battles || {})
      .map((key) => String(key).split("|")[0])
      .filter(Boolean)
  );
  const SPACE_BATTLE_NODE_KEYS = new Set(
    Object.keys(window.KORONUS_SPACE_COMBATS?.battles || {})
  );
  const FURIBUNDUS_ID = "furibundus";
  // Story entries pinned onto the chart instead of the screen edge. Offsets are
  // in source-map pixels (8192²), so the marker keeps its distance from the
  // host system at every zoom level.
  const STORY_ANCHORS = STORY_SYSTEM_DEFS;
  const STORY_ICONS = {
    voidship: "assets/icons/ui/voidship-frigate.png",
    dlc1: "icons/screen_cogitator_DLC1.png",
    // DLC4 没有单独的星图贴图；用官方 DLC4 头图做入口牌，尺寸比例与 DLC1 一致。
    dlc4: "icons/screen_processional_DLC4.png",
  };
  // DLC1/DLC4 的入口牌都比虚空舰小，并沿用相同比例。
  const STORY_ICON_SCALES = { dlc1: 2 / 3, dlc4: 2 / 3 };
  const STORY_EDGE_SPACING = 92;
  const STORY_EDGE_OFFSETS = { dlc1: 24 };
  const storyIconImages = {};
  for (const [id, src] of Object.entries(STORY_ICONS)) {
    const image = new Image();
    image.src = src;
    storyIconImages[id] = image;
  }
  const LANDING_SYSTEM_IDS = new Set(
    ((window.KORONUS_LOCATION_DATA && window.KORONUS_LOCATION_DATA.maps) || [])
      .filter((m) => m && m.category === "landing" && m.systemId)
      .map((m) => m.systemId)
  );
  Object.keys(STORY_SYSTEM_DEFS).forEach((id) => LANDING_SYSTEM_IDS.add(id));
  // 有些降落点是星系内节点上的 enter-point 链接触发的（朗恩之带被掠夺的空间站、
  // 艾维罗斯漂流的虚空舰）。这类节点的 landings 本身就是原生证据，地图记录
  // 里 category/systemId 可能对不上，所以再按节点补一遍。
  for (const system of (window.KORONUS_LOCATION_DATA && window.KORONUS_LOCATION_DATA.systems) || []) {
    if (!system || !system.id) continue;
    const hasLanding = (system.nodes || []).some((node) => node && Array.isArray(node.landings) && node.landings.length);
    if (hasLanding) LANDING_SYSTEM_IDS.add(system.id);
  }
  // DLC3 星系默认走橙色，但这些星系里确实有可降落地点时按「可降落红」显示，
  // 不要被 DLC3 橙盖掉（太阳之泪：扎尔科夫一线 6 张降落图）。
  const DLC3_LANDING_RED = new Set(["dlc3-sys17"]);


  // 首次打开的语言选择：选过一次就不再弹；语言模式也要跨刷新保留。
  const LANGUAGE_MODE_KEY = "koronus:language-mode";
  const LANGUAGE_GATE_KEY = "koronus:language-gate-seen-v1";
  const INITIAL_LANGUAGE_MODE = (() => {
    try {
      const saved = localStorage.getItem(LANGUAGE_MODE_KEY);
      return saved === "en" || saved === "both" ? saved : "zh";
    } catch (error) {
      return "zh";
    }
  })();

  const state = {
    width: 0,
    height: 0,
    dpr: 1,
    scale: 1,
    fitScale: 1,
    offsetX: 0,
    offsetY: 0,
    selectedId: null,
    hoveredId: null,
    hoveredStoryId: null,
    showRoutes: true,
    showLabels: true,
    dlcs: new Set(["base", "DLC1", "DLC2", "DLC3", "DLC4"]),
    query: "",
    favoritesOnly: false,
    routeMode: false,
    routeStart: null,
    routeEnd: null,
    routePath: [],
    focusResource: null,       // resource name from ?focusResource= (quest page jump)
    focusSystemIds: new Set(),
    resourceFilters: new Set(), // colony resource guids shown on the map / list
    cargoFilters: new Set(), // cargo 种类名（神圣礼物 / 异形造物 …）在列表里统计与排序
    capabilityFilters: new Set(), // system traits: investigate / landing / colony
    showExplored: true, // filter chip is on by default; off hides explored systems
    resourcePanelOpen: false,
    language: INITIAL_LANGUAGE_MODE === "en" ? "en" : "zh",
    // 第三种显示模式：中文为主，名字后面并列英文（中英对照）。
    bilingual: INITIAL_LANGUAGE_MODE === "both",
    pointers: new Map(),
    pinch: null,
    dragging: false,
    moved: false,
    hasInteracted: false,
    zoomActive: false,
    zoomTimer: 0,
    wheelFrame: 0,
    wheelDelta: 0,
    wheelPoint: null,
    bgCache: null,
    imageReady: false,
    focusAnimation: null, // 星图跨星系定位的缓动状态
    lastInteract: 0,   // 最近一次鼠标/键盘/触摸的时间，用来判断能不能歇一歇
    idleTimer: 0,      // 空闲时的低频重绘定时器
    lowPower: false,   // 当前这一帧是不是“没人动、可以省着画”
  };

  const UI_TEXT = {
    zh: {
      documentTitle: "行商浪人一站式互动地图",
      canvasAria: "科罗努斯扩区互动地图，可拖动平移、滚轮缩放、点击星系查看详情，双击进入星系内部",
      openMenu: "打开星域菜单",
      menu: "星域菜单",
      systemBrowser: "星系浏览器",
      sectorName: "科罗努斯扩区",
      loadingMap: "正在读取星图",
      systemIndex: "星系索引",
      toggleFullscreen: "切换全屏",
      fullscreen: "全屏",
      closeMenu: "关闭星域菜单",
      collapseMenu: "收起菜单",
      searchSystems: "从星系到装备都能搜……",
      editText: "编辑文本",
      editingText: "完成编辑",
      favorites: "☆ 收藏",
      addFavorite: "☆ 收藏",
      removeFavorite: "★ 已收藏",
      annotate: "备注 / 图片",
      mapAnnotate: "地图备注 / 图片",
      markerMode: "标点",
      markerHint: "点击地图添加标记；再次点击按钮或按 Esc 退出。",
      resourceView: "资源视图",
      resourceViewHint: "勾选资源或货物后，左侧列表按对应总量从高到低排列，并在星系名下标出数量；两类勾选互不影响。",
      questJournal: "任务日志",
      storyTree: "剧情任务树",
      catalog: "装备图鉴",
      achievements: "成就助手",
      achievementsTitle: "成就助手 · 读档查进度",
      colonyManagement: "殖民地管理",
    colonyQuick: "殖民地",
    trainer: "修改器",
      resourceMarker: "地图标点模式",
      annotationImport: "导入标注",
      annotationExport: "导出标注",
      routePlanner: "航线规划",
      routePickStart: "点击第一个星系作为起点。",
      routePickEnd: "点击第二个星系作为终点。",
      routeNoPath: "已提取航线中无法到达该星系。",
      routeHops: "{count} 次跳跃",
      routeClear: "清除",
      routeStartLabel: "起点",
      routeEndLabel: "终点",
      searchTypeSystem: "星系",
      searchTypeStory: "剧情地点",
      searchTypeEnemy: "敌人",
      searchTypeMap: "地点",
      searchTypeSublocation: "子地点",
      searchTypeNode: "点位",
  searchTypeAchievement: "成就",
      searchTypeItem: "物品",
      searchTypeTrait: "特性",
      dlcFilter: "DLC 筛选",
      filterLabel: "筛选",
      systemTraits: "系统能力",
      filterInvestigate: "可调查",
      filterLanding: "可降落",
      filterColony: "殖民地",
      filterSpaceBattle: "有海战",
      filterExplored: "标记为已探索",
      markExplored: "标记为已探索",
      unmarkExplored: "取消已探索标记",
      exploredTag: "已探索",
      baseContent: "本体",
      displayLanguage: "显示语言",
      showHidden: "显示隐藏节点",
      availableSystems: "可用星系",
      sidebarFootnote: "名称取自游戏内置翻译 · 双击星系进入",
      zoomControls: "缩放控制",
      zoomIn: "放大",
      zoomOut: "缩小",
      fitView: "重置地图视图",
      resetView: "重置视图",
      mapDisplayOptions: "地图显示选项",
      toggleRoutes: "显示或隐藏航线",
      routes: "航线",
      toggleLabels: "显示或隐藏名称",
      labels: "名称",
      interactionHint: "拖动平移 · 滚轮缩放 · 双击星系进入",
      systemDetails: "星系详情",
      closeDetails: "关闭详情",
      sectorCoordinates: "星域坐标",
      connectionCount: "连接数量",
      knownRoutes: "已知航线",
      focusSystem: "定位星系",
      copyLink: "复制链接",
      loadingSector: "正在展开科罗努斯星图",
      noSearchResults: "没有匹配结果。请调整搜索词或 DLC 筛选。",
      noFavorites: "还没有收藏。点击星系或地点详情中的星标即可添加。",
      noConnections: "没有已提取的航线连接。",
      systemRecord: "星系记录",
      hiddenSystemRecord: "隐藏星系记录",
      baseTag: "本体内容",
      hiddenTag: "隐藏节点",
      hiddenShort: "隐藏",
      hasLandingTag: "有可降落地点",
      hasInvestigateTag: "有可调查地点",
      systemBodies: "星球与异常",
      spaceBattlesSection: "海战",
      hasColonyTag: "殖民地",
      hasSpaceBattleTag: "有海战",
      hasStoryTreeTag: "有剧情任务树",
      filterStoryTree: "有剧情树",
      colonyResourcesTitle: "殖民地资源",
      uniqueEquipmentTitle: "独特装备",
      cargoResourcesTitle: "货物统计",
      cargoViewTitle: "货物视图",
      noCargoCategories: "（无货物数据）",
      investigationRewardsTitle: "调查点奖励",
      investigateChoiceNote: "多选一",
      noSystemResources: "（无已提取的星系资源）",
      sourceLocal: "来源：游戏本地场景资源",
      linkCopied: "星系链接已复制",
      mapMissing: "该星系内部地图尚未提取",
      fullscreenDenied: "当前浏览器不允许全屏",
      mapLoadFailed: "星图贴图加载失败",
      mapLoadFailedTitle: "无法加载地图贴图",
      statusCount: "{systems} 个星系 · {routes} 条航线",
      exportTexts: "导出文本",
      importTexts: "导入文本",
      exportTextsTitle: "导出全部自定义文本：改名、星系 / 点位备注、地图名备注、批注、剧情树正文",
      importTextsTitle: "从备份导入全部自定义文本（导入后刷新页面）",
      exportTextsDone: "已导出 {count} 类自定义文本",
      exportTextsEmpty: "还没有可导出的自定义文本",
      importTextsDone: "已导入 {count} 类自定义文本，正在刷新…",
      importTextsBad: "这不是本页面导出的文本备份",
      importTextsEmpty: "备份里没有可识别的文本",
      importTextsConfirm: "将用备份覆盖本地这些自定义文本：\n· {list}\n\n没有出现在备份里的内容保持原样。导入后页面会刷新。",
    },
    en: {
      documentTitle: "Koronus Expanse · Interactive Map",
      canvasAria: "Interactive Koronus Expanse map. Drag to pan, scroll to zoom, click a system for details, and double-click to enter.",
      openMenu: "Open sector menu",
      menu: "Sector menu",
      systemBrowser: "System browser",
      sectorName: "Koronus Expanse",
      loadingMap: "Reading star chart",
      systemIndex: "SYSTEM INDEX",
      toggleFullscreen: "Toggle fullscreen",
      fullscreen: "Fullscreen",
      closeMenu: "Close sector menu",
      collapseMenu: "Collapse menu",
      searchSystems: "Search systems, locations, caches, items or equipment…",
      editText: "Edit text",
      editingText: "Finish editing",
      favorites: "☆ Favorites",
      addFavorite: "☆ Favorite",
      removeFavorite: "★ Favorited",
      annotate: "Notes / images",
      mapAnnotate: "Map notes / images",
      markerMode: "Markers",
      markerHint: "Click the map to add a marker; click the button again or press Esc to finish.",
      resourceView: "Resources",
      resourceViewHint: "Check resources or cargo: the list sorts by the matching total and shows the amounts under each system.",
      questJournal: "Quest Journal",
      storyTree: "Story Branches",
      catalog: "Equipment Catalog",
      achievements: "Achievement Helper",
      achievementsTitle: "Achievement Helper · Check progress from saves",
      colonyManagement: "Colonies",
    colonyQuick: "Colonies",
    trainer: "Trainer",
      resourceMarker: "Marker mode",
      annotationImport: "Import annotations",
      annotationExport: "Export annotations",
      routePlanner: "Route planner",
      routePickStart: "Click the first system as the starting point.",
      routePickEnd: "Click the second system as the destination.",
      routeNoPath: "This system is unreachable through extracted routes.",
      routeHops: "{count} jumps",
      routeClear: "Clear",
      routeStartLabel: "Start",
      routeEndLabel: "Destination",
      searchTypeSystem: "System",
      searchTypeStory: "Story",
      searchTypeEnemy: "Unit",
      searchTypeMap: "Location",
      searchTypeSublocation: "Sublocation",
      searchTypeNode: "Point",
  searchTypeAchievement: "Achievement",
      searchTypeItem: "Item",
      searchTypeTrait: "Trait",
      dlcFilter: "DLC filter",
      filterLabel: "Filter",
      systemTraits: "System traits",
      filterInvestigate: "Investigable",
      filterLanding: "Landing",
      filterColony: "Colony",
      filterSpaceBattle: "Space battle",
      filterExplored: "Explored",
      markExplored: "Mark as explored",
      unmarkExplored: "Clear explored mark",
      exploredTag: "Explored",
      baseContent: "Base",
      displayLanguage: "Display language",
      showHidden: "Show hidden nodes",
      availableSystems: "AVAILABLE SYSTEMS",
      sidebarFootnote: "Names use built-in game localization · Double-click a system to enter",
      zoomControls: "Zoom controls",
      zoomIn: "Zoom in",
      zoomOut: "Zoom out",
      fitView: "Reset map view",
      resetView: "Reset view",
      mapDisplayOptions: "Map display options",
      toggleRoutes: "Show or hide routes",
      routes: "Routes",
      toggleLabels: "Show or hide labels",
      labels: "Labels",
      interactionHint: "Drag to pan · Scroll to zoom · Double-click a system to enter",
      systemDetails: "System details",
      closeDetails: "Close details",
      sectorCoordinates: "Sector coordinates",
      connectionCount: "Connections",
      knownRoutes: "KNOWN ROUTES",
      focusSystem: "Focus system",
      copyLink: "Copy link",
      loadingSector: "Expanding the Koronus star chart",
      noSearchResults: "No matching results. Adjust the search or DLC filter.",
      noFavorites: "No favorites yet. Use the star in a system or location detail panel to add one.",
      noConnections: "No extracted route connections.",
      systemRecord: "SYSTEM RECORD",
      hiddenSystemRecord: "HIDDEN SYSTEM RECORD",
      baseTag: "Base content",
      hiddenTag: "Hidden node",
      hiddenShort: "Hidden",
      hasLandingTag: "Has landing site",
      hasInvestigateTag: "Has investigation",
      systemBodies: "Planets & anomalies",
      spaceBattlesSection: "Space battles",
      hasColonyTag: "Colony",
      hasSpaceBattleTag: "Has space battle",
      hasStoryTreeTag: "Has story branches",
      filterStoryTree: "Story tree",
      colonyResourcesTitle: "Colony resources",
      uniqueEquipmentTitle: "Unique equipment",
      cargoResourcesTitle: "Cargo statistics",
      cargoViewTitle: "Cargo",
      noCargoCategories: "(no cargo data)",
      investigationRewardsTitle: "Investigation rewards",
      investigateChoiceNote: "pick one",
      noSystemResources: "(no extracted system resources)",
      sourceLocal: "Source: local game scene assets",
      linkCopied: "System link copied",
      mapMissing: "This system interior map has not been extracted",
      fullscreenDenied: "Fullscreen is not allowed by this browser",
      mapLoadFailed: "Star chart texture failed to load",
      mapLoadFailedTitle: "Unable to load the map texture",
      statusCount: "{systems} systems · {routes} routes",
      exportTexts: "Export texts",
      importTexts: "Import texts",
      exportTextsTitle: "Export all custom text: renames, system / point notes, map title notes, annotations, story tree bodies",
      importTextsTitle: "Import all custom text from a backup (page reloads afterwards)",
      exportTextsDone: "Exported {count} kinds of custom text",
      exportTextsEmpty: "No custom text to export yet",
      importTextsDone: "Imported {count} kinds of custom text, reloading…",
      importTextsBad: "This file was not exported by this page",
      importTextsEmpty: "No recognizable text in the backup",
      importTextsConfirm: "This will overwrite your local custom text:\n· {list}\n\nAnything not in the backup stays as it is. The page reloads after importing.",
    },
  };

  function ui(key, values = {}) {
    let text = UI_TEXT[state.language][key] || UI_TEXT.zh[key] || key;
    for (const [name, value] of Object.entries(values)) {
      text = text.replaceAll(`{${name}}`, String(value));
    }
    return text;
  }

  function applyLanguage() {
    document.title = ui("documentTitle");
    document.querySelectorAll("[data-i18n]").forEach((element) => {
      element.textContent = ui(element.dataset.i18n);
    });
    document.querySelectorAll("[data-i18n-aria]").forEach((element) => {
      element.setAttribute("aria-label", ui(element.dataset.i18nAria));
    });
    document.querySelectorAll("[data-i18n-title]").forEach((element) => {
      element.title = ui(element.dataset.i18nTitle);
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
      element.placeholder = ui(element.dataset.i18nPlaceholder);
    });
    document.querySelectorAll("[data-text-edit-toggle]").forEach((button) => {
      const active = button.getAttribute("aria-pressed") === "true";
      button.setAttribute("aria-label", ui(active ? "editingText" : "editText"));
      button.title = ui(active ? "editingText" : "editText");
    });
    document.getElementById("favoritesFilter").textContent = ui("favorites");
    document.getElementById("locationAnnotate").textContent = ui("annotate");
    document.getElementById("equipmentAnnotate").textContent = ui("annotate");
    document.querySelectorAll("[data-annotation-action]").forEach((button) => {
      const label = ui(button.dataset.annotationAction === "import" ? "annotationImport" : "annotationExport");
      button.setAttribute("aria-label", label);
      button.title = label;
    });
    for (const id of ["locationMarkerToggle"]) {
      const button = document.getElementById(id);
      if (!button) continue;
      button.title = ui("markerMode");
      button.setAttribute("aria-label", ui("markerMode"));
      button.setAttribute("aria-pressed", String(window.KoronusAnnotations?.isMode("marker")));
      button.classList.toggle("active", window.KoronusAnnotations?.isMode("marker"));
    }
    const mapAnnotate = document.getElementById("locationMapAnnotate");
    if (mapAnnotate) {
      mapAnnotate.title = ui("mapAnnotate");
      mapAnnotate.setAttribute("aria-label", ui("mapAnnotate"));
    }
    document.getElementById("routePanel")?.setAttribute("aria-label", ui("routePlanner"));
    document.getElementById("routeClear")?.replaceChildren(document.createTextNode(ui("routeClear")));
    renderRoutePanel();
    window.dispatchEvent(new CustomEvent("koronus:text-language"));
  }

  const stars = Array.from({ length: 90 }, (_, index) => ({
    x: ((index * 73 + 19) % 997) / 997,
    y: ((index * 137 + 47) % 991) / 991,
    radius: index % 7 === 0 ? 1.2 : 0.55,
    alpha: 0.12 + (index % 5) * 0.035,
  }));

  const mapImage = new Image();
  mapImage.decoding = "async";

  // 底图文件本体已经裁掉了四周的纯白留白（4096 底图上裁掉 x14/y740，
  // 画面区 4066×2593）。为了不动 px/py、标注归一化坐标、fitView/constrainView
  // 用的 content 矩形，这里仍按「整张 4096 图」的坐标系摆放：裁剪后的位图
  // 等于原图 (14, 740) 处的子图。
  const MAP_CROP = { x: 14, y: 740, width: 4066, height: 2593 };

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  // 星系有没有剧情分支树（内置树 + 自己建/导入的树）。绘制每帧都会问，做 1 秒缓存，
  // 树数据变化时由 koronus:story-tree-changed 立刻作废。
  let storyTreeIds = null;
  let storyTreeIdsAt = 0;
  function storyTreeSystems() {
    const now = Date.now();
    if (storyTreeIds && now - storyTreeIdsAt < 1000) return storyTreeIds;
    const ids = new Set();
    const api = window.KoronusStoryTree;
    if (api && typeof api.available === "function") {
      for (const system of data.systems) {
        if (api.available(system.id)) ids.add(system.id);
      }
    }
    storyTreeIds = ids;
    storyTreeIdsAt = now;
    return ids;
  }
  function hasStoryTree(systemId) {
    return Boolean(systemId) && storyTreeSystems().has(systemId);
  }
  window.addEventListener("koronus:story-tree-changed", () => {
    storyTreeIds = null;
    // 「有剧情树」筛选开着时，新建 / 导入 / 删除树要立刻反映到左侧列表
    if (state.capabilityFilters && state.capabilityFilters.has("storytree")) {
      if (state.selectedId && !isSystemVisible(systemsById.get(state.selectedId))) clearSelection();
      renderList();
    }
  });

  function systemHasCapability(system, capability) {
    if (!system) return false;
    if (capability === "investigate") return MYSTERY_SYSTEM_IDS.has(system.id);
    if (capability === "landing") return LANDING_SYSTEM_IDS.has(system.id);
    if (capability === "colony") return COLONY_SYSTEM_IDS.has(system.id);
    if (capability === "spacebattle") return SPACE_BATTLE_SYSTEM_IDS.has(system.id);
    if (capability === "storytree") return hasStoryTree(system.id);
    return true;
  }

  function isSystemVisible(system) {
    if (!system) return false;
    // The three DLC3 systems carry a null `dlc` in native data; classify them
    // by id whitelist so the DLC3 filter shows/hides them correctly.
    const dlcVisible = state.dlcs.has(systemDlcId(system));
    if (!dlcVisible) return false;
    // "标记为已探索" is on by default. Switching it off hides every system
    // carrying a local explored mark from the map and the sidebar list.
    if (!state.showExplored && exploredSystems()[system.id]) return false;
    // Capability chips are an OR filter: picking 可调查 + 殖民地 shows systems
    // that have either trait; no chip selected means no capability filtering.
    if (!state.capabilityFilters.size) return true;
    return [...state.capabilityFilters].some((capability) => systemHasCapability(system, capability));
  }

  function systemNameIn(system, language) {
    // 莱卡德/科摩罗的弹框名与大地图剧情标签共用同一个名称来源。
    if (system.storyId) {
      const story = (window.KORONUS_LOCATION_DATA?.storyLocations || [])
        .find((entry) => entry && entry.id === system.storyId);
      if (story) return storyNameIn(story, language);
    }
    const official = system.name && typeof system.name === "object"
      ? (language === "zh" ? system.name.zh || system.name.en : system.name.en || system.name.zh)
      : (language === "zh" ? system.nameZh || system.name : system.nameEn || system.name);
    const baseName = window.KoronusText?.label(`system:${system.id}:name`, language, official) || official;
    let name = baseName;
    if (!system.dlc || baseName.startsWith(`${system.dlc} `)) name = baseName;
    else name = `${system.dlc} - ${baseName}`;
    // DLC3 systems have a null `dlc` field in game data; label via id whitelist.
    if (DLC3_SYSTEM_IDS.has(system.id) && !name.startsWith("DLC3")) {
      name = (DLC3_NAME_PREFIX[language] || DLC3_NAME_PREFIX.zh) + name;
    }
    return name;
  }

  function systemName(system) {
    const primary = systemNameIn(system, state.language);
    if (!state.bilingual) return primary;
    const secondary = systemNameIn(system, state.language === "zh" ? "en" : "zh");
    // DLC 前缀已经在主语言里出现过，副语言里去掉以免重复两遍。
    const trimmed = secondary.replace(/^DLC\d+ - /, "");
    return trimmed && trimmed !== primary ? `${primary} · ${trimmed}` : primary;
  }

  function storyLocations() {
    return window.KORONUS_LOCATION_DATA?.storyLocations || [];
  }

  function storyNameIn(location, language) {
    const official = language === "zh" ? location.name?.zh || location.name?.en : location.name?.en || location.name?.zh;
    return window.KoronusText?.label(`story:${location.id}:name`, language, official) || official;
  }

  function storyMapNameIn(location, language) {
    // 大地图入口牌可以用带 DLC 前缀的短名；详情页仍沿用剧情本名。
    const custom = location.mapLabel;
    const official = custom
      ? (language === "zh" ? custom.zh || custom.en : custom.en || custom.zh)
      : storyNameIn(location, language);
    const key = `story:${location.id}:${custom ? "mapName" : "name"}`;
    return window.KoronusText?.label(key, language, official) || official;
  }

  function storyName(location) {
    const primary = storyMapNameIn(location, state.language);
    if (!state.bilingual) return primary;
    const secondary = storyMapNameIn(location, state.language === "zh" ? "en" : "zh");
    return secondary && secondary !== primary ? `${primary} · ${secondary}` : primary;
  }

  let searchIndex = null;

  function namePair(value, en, zh) {
    if (value && typeof value === "object") return { zh: value.zh || value.en || "", en: value.en || value.zh || "" };
    return { zh: zh || value || "", en: en || value || "" };
  }

  function sameMapNameCount(key) {
    if (!key) return 0;
    // 放在函数属性上而不是模块级 const：mapName() 在脚本启动早期就会被调用，
    // 那时模块级 const 还处在 TDZ，会直接抛错把整页搜索弄空。
    const cache = sameMapNameCount.cache || (sameMapNameCount.cache = new Map());
    if (cache.has(key)) return cache.get(key);
    const all = (window.KORONUS_LOCATION_DATA && window.KORONUS_LOCATION_DATA.maps) || [];
    // 数据脚本还没加载时不要缓存 0，否则后面真正算的时候永远拿不到正确数量。
    if (!all.length) return 0;
    let count = 0;
    for (const entry of all) {
      const pair = namePair(entry.entryLabel || entry.name);
      if ((pair.zh || pair.en) === key) count += 1;
    }
    cache.set(key, count);
    return count;
  }

  function mapName(map) {
    const pair = namePair(map.entryLabel || map.name);
    // 只有真正同名的多版本地图才带“ 1 / 2”。单独一张「异形墓穴」不能因为
    // variantIndex=1 就被叫成「异形墓穴 1」，否则侧栏和搜索里会像重复地点。
    const suffix = Number.isInteger(map.variantIndex) && sameMapNameCount(pair.zh || pair.en) > 1
      ? ` ${map.variantIndex}`
      : "";
    const customZh = window.KoronusText?.label(`map:${map.id}:name`, "zh", "") || "";
    const customEn = window.KoronusText?.label(`map:${map.id}:name`, "en", "") || "";
    // Only the official multi-version name gets a number; a user-entered map
    // name is already complete and should not turn into "名称 1".
    return {
      zh: customZh || `${pair.zh}${suffix}`,
      en: customEn || `${pair.en}${suffix}`,
    };
  }

  function normalizedSearch(value) {
    return String(value || "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase();
  }

  // 声望商人：搜索结果里显示阵营声望而不是商品所在地点。与 colony.js 的
  // REPUTATION_FACTIONS 保持同一组 id，避免两处名称对不上。
  const REPUTATION_BY_MERCHANT = {
    "merchant-6f47d240ae65": { zh: "卡斯巴利卡", en: "Kasballica" },
    "merchant-9ad977fdb4ad": { zh: "帝国海军", en: "Imperial Navy" },
    "merchant-6acf93b5fcce": { zh: "虚空协联", en: "Void Union" },
    "merchant-eb5a3f4364a2": { zh: "圣德鲁苏斯", en: "Drusians" },
    "merchant-a408822526b7": { zh: "开拓者", en: "Explorators" },
  };

  function buildSearchIndex() {
    if (searchIndex) return searchIndex;
    const locationData = window.KORONUS_LOCATION_DATA || {};
    const maps = Array.isArray(locationData.maps) ? locationData.maps : [];
    const stories = Array.isArray(locationData.storyLocations) ? locationData.storyLocations : [];
    const systems = Array.isArray(locationData.systems) ? locationData.systems : data.systems;
    const mapsById = new Map(maps.map((map) => [map.id, map]));
    const storiesById = new Map(stories.map((story) => [story.id, story]));
    const systemsByIdSearch = new Map(systems.map((system) => [system.id, system]));
    // 子地点和它唯一的那张地图同名时，侧栏只保留“地点”一条。否则搜索
    // “异形墓穴”会出现「异形墓穴 / 子地点」和「异形墓穴 1 / 地点」两行，
    // 看起来像数据重复。多图子地点或名字不同则照常保留层级。
    const subMapNames = new Map();
    for (const map of maps) {
      if (!map.sublocationId) continue;
      const parentKind = map.parentLocationId ? "story" : "system";
      const parentId = map.parentLocationId || map.systemId;
      if (!parentId) continue;
      const key = `${parentKind}:${parentId}:${map.sublocationId}`;
      const pair = namePair(map.entryLabel || map.name);
      const name = pair.zh || pair.en;
      if (!name) continue;
      if (!subMapNames.has(key)) subMapNames.set(key, new Set());
      subMapNames.get(key).add(name);
    }
    const sublocationShadowedByMap = (kind, parentId, sublocation) => {
      const names = subMapNames.get(`${kind}:${parentId}:${sublocation.id}`);
      if (!names || names.size !== 1) return false;
      const pair = namePair(sublocation.name);
      const name = pair.zh || pair.en;
      return Boolean(name) && names.has(name);
    };
    // 边缘入口（虚空舰 / 虚空之影）只是为了弹框造出来的星系记录，没有星图坐标；
    // 搜索里它们已经有同名剧情条目，再列一条「星系」纯属重复。
    const edgeIds = new Set(EDGE_STORY_SYSTEMS.map((system) => system.id));
    const searchSystems = systems.filter((system) => !edgeIds.has(system.id));
    const results = [];
    // 玩家常用别名 / 误记名（uuid -> 额外搜索词），不影响正式名称显示。
    const ITEM_NAME_ALIASES = {
      "46da1ebb6b21461cbff80b54e4bfdff1": ["实验性灵能增幅器"],
      "440328a22ae14ae99b95cbd1da2fddee": ["特许舰船船长的单片眼镜"],
    };
    const itemAliases = (id) => ITEM_NAME_ALIASES[String(id || "").toLowerCase()] || null;
    const add = (type, key, title, context, dlc, target, searchText) => results.push({
      type, key, title, context: context || { zh: "", en: "" }, dlc: dlc || "base", target,
      searchText: Array.isArray(searchText) ? searchText.filter(Boolean) : null,
    });
    // 调查点记录里的奖励文本可能藏在 rewards / choices / flow 任意一处
    // （flow 里的 choice.reward、check.successReward / failReward 很常见），
    // 旧代码只读 rewards 和 choices，大量奖励从来没进过搜索。这里深度收集
    // 所有有语义的文本，既供奖励解析，也供调查点本体当搜索词。
    const poiRecordTexts = (record) => {
      const texts = [];
      const seenText = new Set();
      const push = (value) => {
        if (!value) return;
        if (typeof value === "string") {
          const text = value.trim();
          if (text && !seenText.has(text)) {
            seenText.add(text);
            texts.push(text);
          }
          return;
        }
        if (Array.isArray(value)) {
          value.forEach(push);
          return;
        }
        if (typeof value === "object") {
          ["zh", "en", "reward", "successReward", "failReward", "effect", "successEffect", "failEffect",
            "rewards", "choices", "flow", "story", "note", "result", "success", "fail", "sharedResult"]
            .forEach((key) => push(value[key]));
        }
      };
      push(record);
      return texts;
    };
    // 奖励解析用：整条记录的全部文本（含奖励字段）。
    const poiFullTextsOfNode = (node, record) => {
      const texts = new Set();
      const raw = (window.KORONUS_INVESTIGATION_NODES || {})[node.id];
      if (raw) poiRecordTexts(raw).forEach((text) => texts.add(text));
      if (record) poiRecordTexts(record).forEach((text) => texts.add(text));
      return [...texts];
    };
    // 调查点的剧情 / 选项文本不再进搜索词：侧栏只按点位名字定位，
    // 剧情原文搜出来一堆同名点位反而干扰找装备和特性。

    for (const system of searchSystems) {
      const pair = namePair(system.name, system.nameEn, system.nameZh);
      // DLC3 / DLC4 ids carry a null dlc in native data; classify by whitelist.
      const sysDlc = systemDlcId(system);
      add("system", `system:${system.id}:name`, pair, {}, sysDlc, { kind: "system", id: system.id });
    }
    for (const story of stories) {
      add("story", `story:${story.id}:name`, namePair(story.name), {}, storyDlcId(story), { kind: "story", id: story.id });
      for (const sublocation of story.sublocations || []) {
        if (sublocationShadowedByMap("story", story.id, sublocation)) continue;
        add("sublocation", `node:${sublocation.id}:name`, namePair(sublocation.name), namePair(story.name), storyDlcId(story), { kind: "sublocation", id: `story:${story.id}:${sublocation.id}` });
      }
    }
    for (const system of systems) {
      for (const sublocation of system.sublocations || []) {
        if (sublocationShadowedByMap("system", system.id, sublocation)) continue;
        add("sublocation", `node:${sublocation.id}:name`, namePair(sublocation.name), namePair(system.name, system.nameEn, system.nameZh), systemDlcId(system), { kind: "sublocation", id: `system:${system.id}:${sublocation.id}` });
      }
    }

    const seenItems = new Set();
    // 星系内节点（星系图上的残骸/藏匿处/行星）的储藏物品同样要能搜到，
    // 比如斯派克星系「丛林世界」里的防御协议。它们不在 maps[].nodes 里，
    // 用独立去重集，避免改写既有地图/商人来源的搜索结果。
    const sysItemSeen = new Set();
    for (const system of systems) {
      const sysTitle = namePair(system.name, system.nameEn, system.nameZh);
      for (const node of system.nodes || []) {
        for (const item of node.items || []) {
          const itemId = String(item.uuid || item.id || item.name?.en || item.name?.zh || "");
          if (!itemId || sysItemSeen.has(itemId)) continue;
          sysItemSeen.add(itemId);
          const nodeTitle = namePair(node.name);
          add("item", `item:${itemId}:name`, namePair(item.name),
            { zh: `${sysTitle.zh} · ${nodeTitle.zh}`, en: `${sysTitle.en} · ${nodeTitle.en}` },
            system.dlc || "base", { kind: "system", id: system.id, nodeId: node.id, itemId });
        }
      }
    }
    // 剧情拾取 / 剧情奖励节点优先占位：同一件装备若同时挂在某个敌人身上，
    // 侧边栏先给出“它在哪张图的剧情点”，而不是只报那个携带者。
    for (const map of maps) {
      const storyTitle = mapName(map);
      const storyDlc = map.dlc || "base";
      for (const node of map.nodes || []) {
        const sourceKind = (node.source || {}).kind;
        if (sourceKind !== "wiki_story" && sourceKind !== "native_story" && sourceKind !== "quest_story") continue;
        const storyNodeTitle = namePair(node.name);
        for (const item of node.items || []) {
          const itemId = String(item.uuid || item.id || item.name?.en || item.name?.zh || "");
          if (!itemId || seenItems.has(itemId)) continue;
          seenItems.add(itemId);
          add("item", `item:${itemId}:name`, namePair(item.name),
            { zh: `${storyTitle.zh} · ${storyNodeTitle.zh}`, en: `${storyTitle.en} · ${storyNodeTitle.en}` },
            storyDlc, { kind: "map", id: map.id, nodeId: node.id, itemId });
        }
      }
    }
    const enemyMaps = (window.KORONUS_MAP_ENEMIES && window.KORONUS_MAP_ENEMIES.maps) || {};
    for (const map of maps) {
      const title = mapName(map);
      const parentSystem = systemsByIdSearch.get(map.parentSystemId || map.systemId);
      const parentStory = storiesById.get(map.parentLocationId);
      const parent = parentStory ? namePair(parentStory.name) : parentSystem ? namePair(parentSystem.name, parentSystem.nameEn, parentSystem.nameZh) : { zh: "", en: "" };
      const dlc = map.dlc || parentSystem?.dlc || parentStory?.dlc || "base";
      add("map", `map:${map.id}:name`, title, parent, dlc, { kind: "map", id: map.id });
      const addMapItem = (item, nodeTitle, nodeId) => {
        const itemId = String(item.uuid || item.id || item.name?.en || item.name?.zh || "");
        if (!itemId || seenItems.has(itemId)) return;
        seenItems.add(itemId);
        add("item", `item:${itemId}:name`, namePair(item.name), { zh: `${title.zh} · ${nodeTitle.zh}`, en: `${title.en} · ${nodeTitle.en}` }, dlc, { kind: "map", id: map.id, nodeId, itemId }, itemAliases(itemId));
      };
      for (const node of map.nodes || []) {
        // npc 节点是地图上的人物标记（例如伊莉耶特），event 节点是地图事件
        // （例如莱卡德的「黑暗灵族舰船残骸」，身上带 3 件战利品）。这两类
        // 过去被排除在索引外，名字、事件和战利品都搜不到。
        if (!["planet", "point", "cache", "loot", "event", "npc"].includes(node.type)) continue;
        const nodeTitle = namePair(node.name);
        if (!nodeTitle.zh && !nodeTitle.en) continue;
        add("node", `node:${node.id}:name`, nodeTitle, title, dlc, { kind: "map", id: map.id, nodeId: node.id });
        for (const item of node.items || []) addMapItem(item, nodeTitle, node.id);
      }
      // Enemy drops are not part of map.nodes; they live in map-enemies.js.
      // Keep their loot searchable, but do not index enemy units themselves.
      for (const enemy of enemyMaps[map.id] || []) {
        const enemyTitle = namePair(enemy.name);
        if (!enemyTitle.zh && !enemyTitle.en) continue;
        for (const item of enemy.drops || []) addMapItem(item, enemyTitle, enemy.id);
      }
    }
    // Merchant stock is not part of map.nodes; index it separately so the
    // sidebar can find e.g. 微光钢刀 or a merchant-only relic. Each result keeps
    // the merchant as its context and opens that merchant plus the item card.
    const merchantSeen = new Set();
    for (const merchant of (window.KoronusMerchants?.list?.() || [])) {
      const merchantTitle = namePair(merchant.listName || merchant.name);
      const place = namePair(merchant.locationName || merchant.mapName || {});
      // 声望商人的装备来自阵营声望货单，不显示地点，改显示对应声望名。
      const rep = REPUTATION_BY_MERCHANT[merchant.id];
      const contextZh = rep ? `${rep.zh}声望` : [merchantTitle.zh, place.zh].filter(Boolean).join(" · ");
      const contextEn = rep ? `${rep.en} reputation` : [merchantTitle.en, place.en].filter(Boolean).join(" · ");
      for (const row of (Array.isArray(merchant.inventory) ? merchant.inventory : [])) {
        const item = row && (row.item && typeof row.item === "object"
          ? row.item
          : row.equipment && typeof row.equipment === "object"
            ? row.equipment
            : null);
        if (!item || !(item.name?.zh || item.name?.en)) continue;
        const itemId = String(item.uuid || item.id || row.itemId || row.uuid || "");
        if (!itemId) continue;
        const key = `${merchant.id}:${itemId}`;
        if (merchantSeen.has(key)) continue;
        merchantSeen.add(key);
        const chapterPrefixZh = Number(row.chapter) === 4 ? "第四章 · " : "";
        const chapterPrefixEn = Number(row.chapter) === 4 ? "Chapter 4 · " : "";
        add("item", `item:${itemId}:name`, namePair(item.name), {
          zh: `${chapterPrefixZh}${contextZh}`,
          en: `${chapterPrefixEn}${contextEn}`,
        }, merchant.dlc || "base", {
          kind: "merchant",
          id: merchant.id,
          itemId,
          item,
          chapter: Number(row.chapter) === 4 ? 4 : 2,
        });
      }
    }
    // 殖民地项目 / 发展事件的奖励（装备与特性）也要能从侧边栏搜到：
    // 搜索词命中奖励名，结果显示「殖民地X级项目XX」或「X级发展事件」，
    // 点击直达对应殖民地详情。
    // 剧情 / 同伴赠予的装备（npc-gifts.js）：这些物品不在任何箱子里，
    // 单独索引，搜索结果写明「地图 · NPC 赠予」，点击跳到那位 NPC。
    for (const gift of (window.KORONUS_NPC_GIFTS || {}).gifts || []) {
      const npcName = namePair(gift.npc && gift.npc.name);
      for (const mapId of gift.maps || []) {
        const map = mapsById.get(mapId);
        const mapTitle = map ? mapName(map) : namePair({});
        const parentSystemId = map ? (map.parentSystemId || map.systemId) : null;
        const parentSystem = systemsByIdSearch.get(parentSystemId);
        const dlc = (map && map.dlc) || (parentSystem && parentSystem.dlc) || "base";
        const context = {
          zh: [mapTitle.zh, `${npcName.zh}赠予`].filter(Boolean).join(" · "),
          en: [mapTitle.en, `given by ${npcName.en}`].filter(Boolean).join(" · "),
        };
        for (const item of gift.items || []) {
          const itemId = String(item.uuid || "");
          if (!itemId) continue;
          add("item", `item:${itemId}:name`, namePair(item.name), context, dlc, {
            kind: "npcGift",
            id: mapId,
            nodeId: gift.npcNodeId || null,
            npcBlueprint: gift.npc && gift.npc.blueprint,
            itemId,
          });
        }
        // 声望选项没有物品 uuid，也要能被搜索到；点击后只定位到那位 NPC。
        for (const rep of Array.isArray(gift.reputation) ? gift.reputation : []) {
          const repName = namePair(rep.name);
          const delta = Number(rep.delta) || 0;
          if (!repName.zh && !repName.en) continue;
          add("item", `rep:${gift.id}:${rep.faction}:${delta}`, {
            zh: `${repName.zh} ${delta > 0 ? `声望 +${delta}` : "无声望"}`,
            en: `${repName.en} ${delta > 0 ? `reputation +${delta}` : "no reputation"}`,
          }, context, dlc, {
            kind: "npcGift",
            id: mapId,
            nodeId: gift.npcNodeId || null,
            npcBlueprint: gift.npc && gift.npc.blueprint,
          });
        }
      }
    }
    // 同伴入队自带装备：不在箱子/商人/地图点位上，但玩家常会拿名字来搜，
    // 搜索结果显示“XX入队自带”，点击直接弹出装备卡。
    const startGear = (window.KORONUS_COMPANION_STARTING_GEAR || {}).items || [];
    const allItemDetails = (window.KORONUS_ITEM_DETAILS || {}).items || {};
    for (const entry of startGear) {
      const itemId = String(entry.uuid || "");
      if (!itemId) continue;
      const detail = allItemDetails[itemId];
      const item = detail ? Object.assign({ uuid: itemId }, detail) : { uuid: itemId, name: entry.name };
      const companion = namePair(entry.companion);
      const context = {
        zh: companion.zh ? `${companion.zh}入队自带` : "入队自带",
        en: companion.en ? `${companion.en} starting equipment` : "Starting equipment",
      };
      add("item", `item:${itemId}:name`, namePair(item.name || entry.name), context, entry.dlc || "base",
        { kind: "companionStart", itemId, item }, itemAliases(itemId) || entry.aliases || null);
    }
    const colonyData = window.COLONY_DATA || {};
    const colonies = Array.isArray(colonyData.colonies) ? colonyData.colonies : [];
    const systemIdOfColony = (colonyId) => {
      const c = colonies.find((col) => col.id === colonyId);
      return c ? c.systemId : null;
    };
    const rankZh = (rank) => ({ 1: "一", 2: "二", 3: "三", 4: "四", 5: "五" })[Number(rank)] || String(rank);
    const addColonyReward = (nameValue, context, dlc, systemId, detailKind, detailId, seen, resultType) => {
      const pair = namePair(nameValue);
      if (!pair.zh && !pair.en) return;
      // 「王朝编年史」只是剧情记录，没有机制效果，进搜索只会刷屏。
      const type = resultType || "item";
      const traitKey = pair.zh || pair.en;
      if (type === "trait") {
        if (traitKey === "王朝编年史" || traitKey === "Chronicle of the Protectorate") return;
        // 发展事件的特性全局只留一条；同一份特性会在多个事件里重复给。
        if (detailKind === "development") {
          if (devTraitSeen.has(traitKey)) return;
          devTraitSeen.add(traitKey);
        }
      }
      const id = `${detailKind}:${detailId}:reward:${pair.zh || pair.en}`;
      if (seen.has(id)) return;
      seen.add(id);
      add(type, `item:${id}:name`, pair, context, dlc, {
        kind: "colonyRef", systemId, detailKind, detailId,
      });
    };
    const colonySeen = new Set();
    const devTraitSeen = new Set();
    const projects = colonyData.projects || {};
    colonies.forEach((colony) => {
      (colony.projects || []).forEach((projectId) => {
        const project = projects[projectId];
        if (!project) return;
        const ctx = {
          zh: `殖民地${rankZh(project.rank)}级项目${(project.title || {}).zh || ""}`,
          en: `Colony rank ${project.rank} project ${(project.title || {}).en || ""}`,
        };
        (project.rewards || []).forEach((reward) => {
          if (!reward) return;
          const isTrait = Boolean(reward.trait || reward.feature || String(reward.kind || "").includes("Trait"));
          const name = reward.trait?.name || reward.feature?.name || reward.item?.name;
          if (name) addColonyReward(name, ctx, "base", colony.systemId, "project", projectId, colonySeen, isTrait ? "trait" : "item");
        });
      });
    });
    const devData = window.COLONY_DEVELOPMENT_EVENTS || {};
    // 发展事件的装备通常只出现在「选项奖励」的纯文字里，而 event.effects
    // 往往为空。用原生 rewardIndex 把文字反查成带 id 的装备，侧栏搜索才能
    // 命中「马尔皮裹尸布」这类物品；资源/属性数值仍交给资源索引，不在这里建条目。
    const devRewardIndex = devData.rewardIndex || {};
    const devItemDetails = (window.KORONUS_ITEM_DETAILS || {}).items || {};
    const devRewardLookup = new Map();
    const devRewardKey = (value) => normalizedSearch(value)
      .replace(/[\s"'“”‘’·・:：,，.。!！?？\-—_()（）\[\]【】]/g, "");
    Object.keys(devRewardIndex).forEach((label) => {
      const entry = devRewardIndex[label];
      if (!entry || !entry.id) return;
      const key = devRewardKey(label);
      if (key && !devRewardLookup.has(key)) devRewardLookup.set(key, entry);
    });
    const devRewardEntry = (text) => {
      if (typeof text !== "string") return null;
      const raw = text.trim();
      const name = raw
        .replace(/^(获得|奖励|解锁|特性|特质|物品|消耗)\s*[:：]?\s*/, "")
        .replace(/\s*[（(][^)）]*[)）]\s*$/, "")
        .replace(/\s*[×xX]\s*\d+\s*$/, "")
        .trim();
      return devRewardIndex[raw] || devRewardIndex[name] ||
        devRewardLookup.get(devRewardKey(raw)) || devRewardLookup.get(devRewardKey(name)) || null;
    };
    // rewardIndex 只有 77 条，没覆盖到的特性（例如「数据天使之赐福」
    // 「受召者的印记」）在 COLONY_REWARD_DETAILS 里有完整条目，用它兜底。
    const devRewardDetails = (window.COLONY_REWARD_DETAILS || {}).rewards || {};
    const devDetailEntry = (text) => {
      if (typeof text !== "string") return null;
      const name = text.trim()
        .replace(/^(获得|奖励|解锁|特性|特质|物品|消耗)\s*[:：]?\s*/, "")
        .replace(/\s*[（(][^)）]*[)）]\s*$/, "")
        .replace(/\s*[×xX]\s*\d+\s*$/, "")
        .trim();
      const list = devRewardDetails[name];
      if (!Array.isArray(list) || !list.length) return null;
      const entry = list[0];
      const type = String(entry.type || "");
      const kind = /Feature|Buff|Trait/.test(type) ? "feature" : (/Item/.test(type) ? "item" : "");
      if (!kind) return null;
      return { kind, id: entry.id, name: entry.name || name };
    };
    (devData.events || []).forEach((event) => {
      const systemId = systemIdOfColony(event.colonyId);
      if (!systemId) return;
      // 搜索结果要能一眼看出是哪个殖民地的事件：写成「殖民地名-X级发展事件」。
      const colonyRecord = colonies.find((col) => col.id === event.colonyId);
      const colonyPair = namePair(event.colonyName || (colonyRecord && colonyRecord.title));
      const devRankZh = `${rankZh(event.rank)}级发展事件`;
      const devRankEn = `Rank ${event.rank} development event`;
      const ctx = {
        zh: colonyPair.zh ? `${colonyPair.zh}-${devRankZh}` : devRankZh,
        en: colonyPair.en ? `${colonyPair.en} - ${devRankEn}` : devRankEn,
      };
      const addDevReward = (text) => {
        const entry = devRewardEntry(text) || devDetailEntry(text);
        // 装备照旧补全；特性 / 特质也要能搜到（例如荒寂岩地二级事件里的
        // 「强大的仆人」）。去重和「王朝编年史」过滤都在 addColonyReward 里。
        if (!entry) return;
        const isTrait = entry.kind === "feature" || entry.kind === "trait";
        if (entry.kind !== "item" && !isTrait) return;
        if (isTrait) {
          addColonyReward(entry.name || text, ctx, "base", systemId, "development", event.id, colonySeen, "trait");
          return;
        }
        // 物品详情表带中英文名，优先用它，侧栏在英文模式也能搜到同一件装备。
        const detail = devItemDetails[entry.id];
        addColonyReward((detail && detail.name) || entry.name || text, ctx, "base", systemId, "development", event.id, colonySeen,
          "item");
      };
      (event.effects || []).forEach((effect) => {
        if (!effect || !["trait", "feature", "item"].includes(effect.kind)) return;
        addColonyReward(effect.name, ctx, "base", systemId, "development", event.id, colonySeen,
          effect.kind === "item" ? "item" : "trait");
      });
      (event.options || []).forEach((option) => {
        if (!option || typeof option !== "object") return;
        [...(option.rewards || []), ...(option.storyRewards || [])].forEach(addDevReward);
      });
    });
    // 调查点给的装备只以自然语言写在奖励里（"获得 受祝福的爆矢枪弹壳 ×1"），
    // 不在任何 items 数组，所以单独解析出一条搜索项，点开直接进调查点。
    const poiStore = window.KORONUS_INVESTIGATION_POINTS || {};
    const poiSeen = new Set();
    const poiPickText = (value) => {
      if (!value) return "";
      if (typeof value === "string") return value;
      return value[state.language] || value.zh || value.en || "";
    };
    const addPoiRewardTexts = (texts, context, dlc, target) => {
      texts.forEach((text) => {
        extractRewardEquipment(poiPickText(text)).forEach(({ name }) => {
          if (!name) return;
          const found = itemDetailByName(name);
          const itemId = found ? found.uuid : "";
          const key = itemId || `name:${name}`;
          if (poiSeen.has(key)) return;
          poiSeen.add(key);
          const pair = found && found.detail.name ? namePair(found.detail.name) : { zh: name, en: name };
          // 调查点奖励的物品不在任何 node.items 里，findItem(uuid) 找不到它；
          // 直接把详情对象带上，点搜索结果才能立刻弹出装备卡。
          const item = found ? Object.assign({ uuid: found.uuid }, found.detail) : null;
          add("item", `item:${key}:name`, pair, context, dlc,
            Object.assign({}, target, { itemId: itemId || null, item }));
        });
      });
    };
    for (const system of systems) {
      const sysTitle = namePair(system.name, system.nameEn, system.nameZh);
      const sysDlc = systemDlcId(system);
      for (const node of system.nodes || []) {
        const record = window.KoronusInvestigationRecord ? window.KoronusInvestigationRecord(node) : null;
        const nodeTitle = namePair(node.name);
        // 星图上的星球 / 异常 / 站点名称过去完全没有进搜索索引（只索引了
        // 它们身上的 items），所以「灰烬世界」这类名字只能在星系列表里看，
        // 侧边栏搜不到。这里补上节点本身。剧情原文不进搜索词。
        const nodeType = String(node.type || "");
        if (["planet", "point", "anomaly", "station"].includes(nodeType) && (nodeTitle.zh || nodeTitle.en)) {
          add("node", `node:${system.id}:${node.id}:name`, nodeTitle, sysTitle, sysDlc,
            { kind: "system", id: system.id, nodeId: node.id },
            [node.internalName]);
        }
        if (!record) continue;
        addPoiRewardTexts(poiFullTextsOfNode(node, record), {
          zh: [sysTitle.zh, nodeTitle.zh, "调查点奖励"].filter(Boolean).join(" · "),
          en: [sysTitle.en, nodeTitle.en, "investigation reward"].filter(Boolean).join(" · "),
        }, sysDlc, { kind: "system", id: system.id, nodeId: node.id });
      }
      (Array.isArray(poiStore[system.id]) ? poiStore[system.id] : []).forEach((poi, index) => {
        const label = poiPickText(poi.name);
        // 原生调查点（PointsForResearchProgress）本身没有对应的星图节点，
        // 名字也只存在于这份列表里；不单独建条目的话「沙漠中的遗骨」这类
        // 调查点名字在侧栏永远搜不到。
        const poiTitle = namePair(poi.name, poiPickText(poi.nameEn));
        if ((poiTitle.zh || poiTitle.en) && label) {
          add("node", `poi:${system.id}:${index}:name`, poiTitle, {
            zh: [sysTitle.zh, "调查点"].filter(Boolean).join(" · "),
            en: [sysTitle.en, "investigation"].filter(Boolean).join(" · "),
          }, sysDlc, { kind: "system", id: system.id, nodeId: poi.nodeId || null });
        }
        addPoiRewardTexts(poiRecordTexts(poi), {
          zh: [sysTitle.zh, label, "调查点奖励"].filter(Boolean).join(" · "),
          en: [sysTitle.en, poiPickText(poi.nameEn) || label, "investigation reward"].filter(Boolean).join(" · "),
        }, sysDlc, { kind: "system", id: system.id, nodeId: null });
      });
    }
    for (const map of maps) {
      const title = mapName(map);
      const parentSystem = systemsByIdSearch.get(map.parentSystemId || map.systemId);
      const dlc = map.dlc || (parentSystem && parentSystem.dlc) || "base";
      for (const node of map.nodes || []) {
        const record = window.KoronusInvestigationRecord ? window.KoronusInvestigationRecord(node) : null;
        if (!record) continue;
        const nodeTitle = namePair(node.name);
        addPoiRewardTexts(poiFullTextsOfNode(node, record), {
          zh: [title.zh, nodeTitle.zh, "调查点奖励"].filter(Boolean).join(" · "),
          en: [title.en, nodeTitle.en, "investigation reward"].filter(Boolean).join(" · "),
        }, dlc, { kind: "map", id: map.id, nodeId: node.id });
      }
    }

    // 剧情 / 调查点特性（traits.js）也进侧栏搜索；点击直接弹出特性卡。
    const traitStore = (window.KORONUS_TRAITS || {}).traits || {};
    Object.keys(traitStore).forEach((key) => {
      const trait = traitStore[key];
      if (!trait) return;
      const name = trait.name && typeof trait.name === "object"
        ? trait.name
        : { zh: trait.name || key, en: trait.name || key };
      if (!name.zh && !name.en) return;
      const record = {
        id: trait.id || key,
        name,
        description: trait.description || null,
        effects: Array.isArray(trait.effects) ? trait.effects : [],
        source: trait.source || null,
      };
      add("trait", `trait:${record.id}:name`, namePair(name), { zh: "剧情特性", en: "Story trait" }, "base", {
        kind: "trait",
        trait: record,
      }, [key]);
    });

    // 成就点位：侧栏搜索能直接按成就名 / 序号 / 完成方法 / 地点名找到
    // 地图上的金杯，点了就跳到那张图并选中节点。一个成就多处点位时只出一
    // 条结果，目标取第一个有节点的点位，上下文写明共有几处。
    const achievementPins = (window.KORONUS_ACHIEVEMENT_PINS && window.KORONUS_ACHIEVEMENT_PINS.entries) || [];
    const achievementItems = (window.RT_ACHIEVEMENTS && window.RT_ACHIEVEMENTS.items) || [];
    if (achievementPins.length && achievementItems.length) {
      const achByNum = new Map(achievementItems.map((item) => [item.num, item]));
      const pinsByNum = new Map();
      achievementPins.forEach((pin) => {
        if (!pin || !Number.isFinite(Number(pin.num))) return;
        const num = Number(pin.num);
        if (!pinsByNum.has(num)) pinsByNum.set(num, []);
        pinsByNum.get(num).push(pin);
      });
      const dlcOfGroup = (group) => {
        const text = String(group || "");
        if (text.includes("DLC1")) return "DLC1";
        if (text.includes("DLC2")) return "DLC2";
        if (text.includes("DLC3")) return "DLC3";
        if (text.includes("DLC4")) return "DLC4";
        return "base";
      };
      pinsByNum.forEach((list, num) => {
        const item = achByNum.get(num);
        if (!item) return;
        const isCoord = (pin) => Number.isFinite(Number(pin.x)) && Number.isFinite(Number(pin.y));
        const primary = list.find((pin) => pin.node)
          || list.find((pin) => isCoord(pin))
          || list[0];
        if (!primary || !primary.map) return;
        const place = primary.place || "";
        const anchor = primary.anchor || "";
        const placeText = anchor ? `${place}${place ? " · " : ""}${anchor}` : place;
        const countText = list.length > 1 ? `${list.length} 处点位 · ` : "";
        add("achievement", `achievement:${num}:name`, namePair(item.name, item.nameEn), {
          zh: `${String(num).padStart(2, "0")} 号 · ${countText}${placeText}`,
          en: `#${num}${list.length > 1 ? ` · ${list.length} locations` : ""}${place ? ` · ${place}` : ""}`,
        }, dlcOfGroup(item.group), {
          kind: primary.kind === "system" ? "system" : "map",
          id: primary.map,
          nodeId: primary.node || null,
        }, [
          String(num),
          item.nameEn,
          item.method,
          item.cond,
          place,
          anchor,
          ...list.map((pin) => pin.place),
          ...list.map((pin) => pin.anchor || ""),
          ...list.map((pin) => pin.method),
        ]);
      });
    }

    searchIndex = results;
    return results;
  }

  function searchResultMatches(result, query) {
    const values = window.KoronusText?.searchValues(result.key, result.title) || [result.title.zh, result.title.en];
    if (Array.isArray(result.searchText)) values.push(...result.searchText);
    return values.some((value) => normalizedSearch(value).includes(query));
  }

  function shortestPath(start, end) {
    if (!start || !end || start === end) return start === end && start ? [start] : [];
    const queue = [start];
    const previous = new Map([[start, null]]);
    while (queue.length) {
      const current = queue.shift();
      for (const next of connectionsBySystem.get(current) || []) {
        if (previous.has(next) || !isSystemVisible(systemsById.get(next))) continue;
        previous.set(next, current);
        if (next === end) {
          const path = [end];
          while (path[0] !== start) path.unshift(previous.get(path[0]));
          return path;
        }
        queue.push(next);
      }
    }
    return [];
  }

  function renderRoutePanel() {
    // The route-planner panel was removed; the two-click shortest-path
    // highlight stays. Keep this a safe no-op for legacy call sites.
    const panel = document.getElementById("routePanel");
    if (!panel) return;
    panel.hidden = !state.routeMode;
    if (!state.routeMode) return;
    panel.querySelector("h2").textContent = ui("routePlanner");
    const hint = document.getElementById("routeHint");
    const summary = document.getElementById("routeSummary");
    const steps = document.getElementById("routeSteps");
    summary.replaceChildren();
    steps.replaceChildren();
    if (!state.routeStart) hint.textContent = ui("routePickStart");
    else if (!state.routeEnd) hint.textContent = ui("routePickEnd");
    else hint.textContent = state.routePath.length ? ui("routeHops", { count: Math.max(0, state.routePath.length - 1) }) : ui("routeNoPath");
    if (state.routeStart) {
      const row = document.createElement("div");
      row.textContent = `${ui("routeStartLabel")}：${systemName(systemsById.get(state.routeStart))}`;
      summary.append(row);
    }
    if (state.routeEnd) {
      const row = document.createElement("div");
      row.textContent = `${ui("routeEndLabel")}：${systemName(systemsById.get(state.routeEnd))}`;
      summary.append(row);
    }
    state.routePath.forEach((id, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "route-step";
      const number = document.createElement("span");
      number.className = "route-step-number";
      number.textContent = String(index + 1).padStart(2, "0");
      const name = document.createElement("span");
      name.textContent = systemName(systemsById.get(id));
      window.KoronusText?.mark(name, `system:${id}:name`, name.textContent);
      button.append(number, name);
      button.addEventListener("click", () => {
        selectSystem(id);
        focusSystem(id);
      });
      steps.append(button);
    });
  }

  function clearRoute() {
    state.routeStart = null;
    state.routeEnd = null;
    state.routePath = [];
    state.routeMode = false;
    const panel = document.getElementById("routePanel");
    if (panel) panel.hidden = true;
  }

  // Kept for legacy call sites (Esc, close button): turning route mode off = clear.
  function setRouteMode(value) {
    if (!value) clearRoute();
  }

  function activateSystem(id, focus = false) {
    // Single click always selects and contributes a route waypoint. Colony UI
    // is opened via dblclick or the detail-panel button so it never blocks a
    // two-click route selection.
    selectSystem(id);
    if (focus) focusSystem(id);
    chooseRouteSystem(id);
  }

  // Route planning is always active: first left-click picks the origin, second
  // picks the destination; clicking empty space cancels both.
  function chooseRouteSystem(id) {
    if (!isSystemVisible(systemsById.get(id))) return;
    state.routeMode = true;
    if (!state.routeStart || state.routeEnd) {
      state.routeStart = id;
      state.routeEnd = null;
      state.routePath = [];
    } else if (id !== state.routeStart) {
      state.routeEnd = id;
      state.routePath = shortestPath(state.routeStart, id);
    }
    renderRoutePanel();
  }

  function drawPlannedRoute() {
    if (state.routePath.length < 2) return;
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (let index = 1; index < state.routePath.length; index += 1) {
      const from = state.routePath[index - 1];
      const to = state.routePath[index];
      const route = data.routes.find((item) => (item.from === from && item.to === to) || (item.from === to && item.to === from));
      if (!route) continue;
      ctx.beginPath();
      route.points.forEach((point, pointIndex) => {
        const screen = screenPoint(point);
        if (pointIndex === 0) ctx.moveTo(screen.x, screen.y);
        else ctx.lineTo(screen.x, screen.y);
      });
      ctx.strokeStyle = "rgba(111, 224, 138, 0.98)";
      ctx.lineWidth = 3.2;
      ctx.shadowColor = "rgba(111, 224, 138, 0.85)";
      ctx.shadowBlur = 12;
      ctx.stroke();
    }
    ctx.restore();
  }

  function openSearchResult(result) {
    const target = result.target;
    if (target.kind === "system") {
      // 星系内节点的物品：既选中星系，也打开星系内视图并定位到该节点。
      activateSystem(target.id, true);
      if (target.nodeId && window.KoronusLocation?.open) {
        window.KoronusLocation.open({ kind: "system", id: target.id, nodeId: target.nodeId, language: state.language });
        // 调查点奖励没有挂在 node.items 上，findItem 会失败；优先直接传物品对象。
        const equipment = target.item || target.itemId;
        if (equipment) window.setTimeout(() => window.KoronusLocation?.openEquipment?.(equipment), 0);
      }
      return;
    }
    if (!window.KoronusLocation) return;
    if (target.kind === "merchant") {
      // 搜索命中商人库存：打开商人界面，滚到该物品所在的声望等级并高亮。
      // 不再自动弹出物品卡，避免卡片盖住刚定位到的库存位置。
      window.KoronusMerchants?.open?.(target.id, {
        itemId: target.itemId,
        itemUuid: target.item?.uuid || target.item?.id || "",
        chapter: target.chapter,
      });
      return;
    }
    if (target.kind === "npcGift") {
      // 剧情赠予的物品：打开地图并选中赠予的那位 NPC，再弹出装备卡。
      const focused = window.KoronusLocation?.focusNode?.(target.id, target.nodeId);
      if (!focused) window.KoronusLocation?.open?.({ kind: "map", id: target.id, language: state.language });
      if (target.itemId) window.setTimeout(() => window.KoronusLocation?.openEquipment?.(target.itemId), 60);
      return;
    }
    if (target.kind === "trait") {
      // 特性搜索结果：直接弹出特性卡（traits.js 的剧情/调查点特性）。
      openBatchTrait(target.trait || target.id);
      return;
    }
    if (target.kind === "colonyRef") {
      // 殖民地项目 / 发展事件奖励：打开对应殖民地并直达该详情。
      window.KoronusColony?.openRef?.(target.systemId, target.detailKind, target.detailId, state.language);
      return;
    }
    if (target.kind === "companionStart") {
      // 同伴入队自带装备没有地图点位，直接打开装备卡。
      window.KoronusLocation?.openEquipment?.(target.item || target.itemId);
      return;
    }
    if (target.kind === "story") window.KoronusLocation.openStory(target.id, state.language);
    else window.KoronusLocation.open({ kind: target.kind, id: target.id, nodeId: target.nodeId, language: state.language });
    const equipment = target.item || target.itemId;
    if (equipment && window.KoronusLocation.openEquipment) window.KoronusLocation.openEquipment(equipment);
  }

  function storyIsShip(location) {
    const image = storyIconImages[location.id];
    return Boolean(image && image.complete && image.naturalWidth);
  }

  function storyScreenPoints() {
    const area = layoutArea();
    const centerY = (area.top + area.bottom) / 2;
    const entries = storyLocations();
    // Anchored entries sit on the chart; the rest keep the edge stack. A story
    // with `edge: true` (voidship) is still an edge entry, not an anchor.
    const edgeEntries = entries.filter((location) => {
      const anchor = STORY_ANCHORS[location.id];
      return !anchor || (!anchor.systemId && !anchor.mapPoint);
    });
    return entries.map((location) => {
      const anchor = STORY_ANCHORS[location.id];
      if (anchor && anchor.mapPoint) {
        const point = screenPoint(anchor.mapPoint);
        return { location, anchored: false, x: point.x, y: point.y };
      }
      const system = anchor && anchor.systemId ? systemsById.get(anchor.systemId) : null;
      if (anchor && system) {
        const base = screenPoint(system);
        return {
          location,
          anchored: true,
          anchorX: base.x,
          anchorY: base.y,
          x: base.x + anchor.dx * coordinateScale * state.scale,
          y: base.y + anchor.dy * coordinateScale * state.scale,
        };
      }
      const sideLocations = edgeEntries.filter((item) => item.side === location.side);
      const sideIndex = Math.max(0, sideLocations.indexOf(location));
      const inset = storyIsShip(location) ? 56 : 30;
      return {
        location,
        anchored: false,
        x: location.side === "left" ? area.left + inset : area.right - inset,
        y: centerY
          + (sideIndex - (sideLocations.length - 1) / 2) * STORY_EDGE_SPACING
          + (STORY_EDGE_OFFSETS[location.id] || 0),
      };
    });
  }

  function isRouteVisible(route) {
    return state.showRoutes && isSystemVisible(systemsById.get(route.from)) && isSystemVisible(systemsById.get(route.to));
  }

  function screenPoint(point) {
    return {
      x: point.px * coordinateScale * state.scale + state.offsetX,
      y: point.py * coordinateScale * state.scale + state.offsetY,
    };
  }

  function markerPoint(normalizedX, normalizedY) {
    return {
      x: normalizedX * imageWidth * state.scale + state.offsetX,
      y: normalizedY * imageHeight * state.scale + state.offsetY,
    };
  }

  function openSectorMarker(x, y) {
    const imageX = (x - state.offsetX) / state.scale;
    const imageY = (y - state.offsetY) / state.scale;
    const normalizedX = imageX / imageWidth;
    const normalizedY = imageY / imageHeight;
    if (normalizedX < 0 || normalizedX > 1 || normalizedY < 0 || normalizedY > 1) return;
    window.KoronusAnnotations?.addMarker("sector", x, y, normalizedX, normalizedY);
  }

  function setMarkerMode(value) {
    const active = Boolean(value);
    if (active) {
      setRouteMode(false);
      window.KoronusText?.setEnabled(false);
    }
    window.KoronusAnnotations?.setMode(active ? "marker" : "off");
    if (active) showToast(ui("markerHint"));
  }

  function renderResourcePanel() {
    const options = document.getElementById("resourceViewOptions");
    if (options) {
      options.replaceChildren();
      COLONY_RESOURCES.forEach((entry) => {
        const label = document.createElement("label");
        label.className = "resource-view-option";
        const input = document.createElement("input");
        input.type = "checkbox";
        input.checked = state.resourceFilters.has(entry.guid);
        input.addEventListener("change", () => {
          if (input.checked) state.resourceFilters.add(entry.guid);
          else state.resourceFilters.delete(entry.guid);
          renderList();
        });
        const name = document.createElement("span");
        name.textContent = entry.name?.[state.language] || entry.name?.zh || entry.name?.en || entry.guid;
        label.append(input, name);
        options.append(label);
      });
    }
    const markerBox = document.getElementById("resourceMarkerToggle");
    if (markerBox) markerBox.checked = Boolean(window.KoronusAnnotations?.isMode("marker"));
    // 货物种类：和殖民地资源同一套勾选逻辑，只是换一批 checkbox 容器。
    const cargoOptions = document.getElementById("cargoViewOptions");
    if (cargoOptions) {
      cargoOptions.replaceChildren();
      cargoCategories().forEach(([name]) => {
        const label = document.createElement("label");
        label.className = "resource-view-option";
        const input = document.createElement("input");
        input.type = "checkbox";
        input.checked = state.cargoFilters.has(name);
        input.addEventListener("change", () => {
          if (input.checked) state.cargoFilters.add(name);
          else state.cargoFilters.delete(name);
          renderList();
        });
        const span = document.createElement("span");
        span.textContent = name;
        label.append(input, span);
        cargoOptions.append(label);
      });
      if (!cargoOptions.children.length) {
        const empty = document.createElement("div");
        empty.className = "resource-view-empty";
        empty.textContent = ui("noCargoCategories");
        cargoOptions.append(empty);
      }
    }
    const hint = document.getElementById("resourceViewHint");
    if (hint) hint.textContent = ui("resourceViewHint");
  }

  function toggleResourcePanel(open) {
    const panel = document.getElementById("resourceViewPopover");
    if (!panel) return;
    state.resourcePanelOpen = open === undefined ? !state.resourcePanelOpen : open;
    panel.hidden = !state.resourcePanelOpen;
    const button = document.getElementById("markerToggle");
    if (button) button.classList.toggle("active", state.resourcePanelOpen);
    if (state.resourcePanelOpen) {
      renderResourcePanel();
      const rect = button.getBoundingClientRect();
      panel.style.right = `${Math.max(8, window.innerWidth - rect.right)}px`;
      // 向上弹出：底部贴按钮上沿，并按上方可用空间限制高度，避免超出视口
      panel.style.bottom = `${Math.max(8, window.innerHeight - rect.top + 10)}px`;
      panel.style.top = "auto";
      const card = panel.querySelector(".resource-view-card");
      if (card) card.style.maxHeight = `${Math.max(160, rect.top - 26)}px`;
    }
  }

  function layoutArea() {
    const sidebarVisible = window.innerWidth > 900 && !sidebar.classList.contains("closed");
    const detailVisible = window.innerWidth > 900 && !detailPanel.hidden;
    // Read the live sidebar / detail widths instead of assuming a fixed offset,
    // so the map recentres when the shared sidebar is dragged narrower or wider.
    const sidebarWidth = sidebarVisible ? sidebar.getBoundingClientRect().width : 0;
    const detailWidth = detailVisible ? detailPanel.getBoundingClientRect().width : 0;
    return {
      left: sidebarVisible ? sidebarWidth + 16 : 24,
      right: state.width - (detailVisible ? detailWidth + 24 : 24),
      top: 24,
      bottom: state.height - 24,
    };
  }

  function fitView() {
    if (!state.width || !state.height) return;
    const area = layoutArea();
    const availableWidth = Math.max(220, area.right - area.left);
    const availableHeight = Math.max(220, area.bottom - area.top);
    state.fitScale = Math.min(availableWidth / content.width, availableHeight / content.height);
    state.scale = state.fitScale;
    state.offsetX = (area.left + area.right) / 2 - (content.x + content.width / 2) * state.scale;
    state.offsetY = (area.top + area.bottom) / 2 - (content.y + content.height / 2) * state.scale;
    state.hasInteracted = false;
    updateScaleReadout();
  }

  function constrainView() {
    // Keep some of the chart on screen, but allow generous panning. The old
    // bounds (28% margin on a nearly viewport-wide fitted image) locked
    // horizontal dragging almost immediately, so widen them substantially.
    const marginX = Math.max(state.width * 0.6, (content.x + content.width) * state.scale * 0.25);
    const marginY = Math.max(state.height * 0.6, (content.y + content.height) * state.scale * 0.25);
    const minX = state.width - (content.x + content.width) * state.scale - marginX;
    const maxX = -content.x * state.scale + marginX;
    const minY = state.height - (content.y + content.height) * state.scale - marginY;
    const maxY = -content.y * state.scale + marginY;
    state.offsetX = clamp(state.offsetX, Math.min(minX, maxX), Math.max(minX, maxX));
    state.offsetY = clamp(state.offsetY, Math.min(minY, maxY), Math.max(minY, maxY));
  }

  function resizeCanvas() {
    const rect = stage.getBoundingClientRect();
    state.width = Math.max(1, rect.width);
    state.height = Math.max(1, rect.height);
    state.dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(state.width * state.dpr);
    canvas.height = Math.round(state.height * state.dpr);
    canvas.style.width = `${state.width}px`;
    canvas.style.height = `${state.height}px`;
    // 背景（渐变 + 星点）只在尺寸变化时画一次，之后整层复用，不再逐帧重画。
    ensureLayers();
    bgCanvas.width = canvas.width;
    bgCanvas.height = canvas.height;
    const bgCtx = bgCanvas.getContext("2d");
    bgCtx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
    drawBackgroundTo(bgCtx);
    if (state.imageReady) {
      if (!state.hasInteracted) fitView();
      else constrainView();
    }
  }

  function updateScaleReadout() {
    const percentage = Math.round((state.scale / state.fitScale) * 100);
    const label = `${percentage}%`;
    if (scaleReadout.textContent !== label) scaleReadout.textContent = label;
  }

  function zoomAt(factor, screenX, screenY) {
    cancelSystemFocus();
    const nextScale = clamp(state.scale * factor, state.fitScale * 0.72, state.fitScale * 8);
    const imageX = (screenX - state.offsetX) / state.scale;
    const imageY = (screenY - state.offsetY) / state.scale;
    state.scale = nextScale;
    state.offsetX = screenX - imageX * state.scale;
    state.offsetY = screenY - imageY * state.scale;
    state.hasInteracted = true;
    constrainView();
    updateScaleReadout();
  }

  function zoomCenter(factor) {
    const area = layoutArea();
    zoomAt(factor, (area.left + area.right) / 2, (area.top + area.bottom) / 2);
  }

  function focusSystem(id) {
    const system = systemsById.get(id);
    if (!system) return;
    const area = layoutArea();
    const centerX = (area.left + area.right) / 2;
    const centerY = (area.top + area.bottom) / 2;
    state.scale = Math.max(state.fitScale * 2.25, state.scale);
    state.offsetX = centerX - system.px * coordinateScale * state.scale;
    state.offsetY = centerY - system.py * coordinateScale * state.scale;
    state.hasInteracted = true;
    constrainView();
    updateScaleReadout();
  }

  function focusSystemTarget(id) {
    const system = systemsById.get(id);
    if (!system) return null;
    const area = layoutArea();
    const centerX = (area.left + area.right) / 2;
    const centerY = (area.top + area.bottom) / 2;
    const saved = { scale: state.scale, offsetX: state.offsetX, offsetY: state.offsetY };
    const scale = Math.max(state.fitScale * 2.25, state.scale);
    state.scale = scale;
    state.offsetX = centerX - system.px * coordinateScale * scale;
    state.offsetY = centerY - system.py * coordinateScale * scale;
    constrainView();
    const target = { scale: state.scale, offsetX: state.offsetX, offsetY: state.offsetY };
    state.scale = saved.scale;
    state.offsetX = saved.offsetX;
    state.offsetY = saved.offsetY;
    return target;
  }

  function focusEase(value) {
    const t = Math.max(0, Math.min(1, value));
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function animateSystemFocus(id, duration = 620) {
    const target = focusSystemTarget(id);
    if (!target) return false;
    const reduceMotion = window.matchMedia
      && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion || !(duration > 0)) {
      state.scale = target.scale;
      state.offsetX = target.offsetX;
      state.offsetY = target.offsetY;
      state.hasInteracted = true;
      constrainView();
      updateScaleReadout();
      wakeFrame();
      return true;
    }
    state.focusAnimation = {
      from: { scale: state.scale, offsetX: state.offsetX, offsetY: state.offsetY },
      target,
      start: performance.now(),
      duration,
    };
    state.hasInteracted = true;
    state.lastInteract = performance.now();
    wakeFrame();
    return true;
  }

  function stepSystemFocus(time) {
    const animation = state.focusAnimation;
    if (!animation) return;
    const now = Number.isFinite(time) ? time : performance.now();
    const raw = Math.min(1, Math.max(0, (now - animation.start) / animation.duration));
    const t = focusEase(raw);
    state.scale = animation.from.scale + (animation.target.scale - animation.from.scale) * t;
    state.offsetX = animation.from.offsetX + (animation.target.offsetX - animation.from.offsetX) * t;
    state.offsetY = animation.from.offsetY + (animation.target.offsetY - animation.from.offsetY) * t;
    updateScaleReadout();
    if (raw >= 1) {
      state.scale = animation.target.scale;
      state.offsetX = animation.target.offsetX;
      state.offsetY = animation.target.offsetY;
      state.focusAnimation = null;
      constrainView();
    }
  }

  function cancelSystemFocus() {
    state.focusAnimation = null;
  }

  function drawBackgroundTo(target) {
    target.fillStyle = "#071115";
    target.fillRect(0, 0, state.width, state.height);
    const gradient = target.createRadialGradient(
      state.width * 0.54,
      state.height * 0.48,
      20,
      state.width * 0.54,
      state.height * 0.48,
      Math.max(state.width, state.height) * 0.7,
    );
    gradient.addColorStop(0, "rgba(31, 62, 69, 0.48)");
    gradient.addColorStop(0.55, "rgba(10, 25, 30, 0.32)");
    gradient.addColorStop(1, "rgba(3, 8, 11, 0.92)");
    target.fillStyle = gradient;
    target.fillRect(0, 0, state.width, state.height);
    for (const star of stars) {
      target.beginPath();
      target.arc(star.x * state.width, star.y * state.height, star.radius, 0, Math.PI * 2);
      target.fillStyle = `rgba(181, 216, 220, ${star.alpha})`;
      target.fill();
    }
  }

  function drawBackground() {
    // The gradient and stars are static for a given canvas size; cache them so
    // the continuous rAF loop does not rebuild the whole backdrop every frame.
    const key = `${Math.round(state.width)}:${Math.round(state.height)}:${state.dpr}`;
    if (!state.bgCache || state.bgCache.key !== key) {
      const layer = document.createElement("canvas");
      layer.width = Math.max(1, Math.round(state.width * state.dpr));
      layer.height = Math.max(1, Math.round(state.height * state.dpr));
      const layerContext = layer.getContext("2d");
      layerContext.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
      drawBackgroundTo(layerContext);
      state.bgCache = { key, layer };
    }
    ctx.drawImage(state.bgCache.layer, 0, 0, state.width, state.height);
  }

  // 背景与地图底图拆成独立图层：
  // - 背景只在窗口尺寸变化时画一次，之后整层复用；
  // - 地图底图交给 CSS 变换，拖动/缩放时 GPU 只移动这一层，不重绘；
  // - canvas 变透明，只画航线、星系、标签这些轻量元素，叠在上面。
  let bgCanvas = null;
  let mapLayer = null;

  function ensureLayers() {
    if (!bgCanvas) {
      bgCanvas = document.createElement("canvas");
      bgCanvas.className = "map-bg-canvas";
      stage.insertBefore(bgCanvas, canvas);
    }
    if (!mapLayer) {
      mapLayer = document.createElement("div");
      mapLayer.className = "map-image-layer";
      stage.insertBefore(mapLayer, canvas);
    }
  }

  function syncMapLayer() {
    if (!state.imageReady || !mapLayer) return;
    if (mapLayer.dataset.ready !== "1") {
      mapLayer.style.width = `${MAP_CROP.width}px`;
      mapLayer.style.height = `${MAP_CROP.height}px`;
      mapLayer.style.backgroundImage = `url("${mapImage.src}")`;
      mapLayer.dataset.ready = "1";
    }
    const x = state.offsetX + MAP_CROP.x * state.scale;
    const y = state.offsetY + MAP_CROP.y * state.scale;
    mapLayer.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${state.scale})`;
  }

  function drawRoutes() {
    if (!state.showRoutes) return;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const route of data.routes) {
      if (!isRouteVisible(route)) continue;
      const highlighted = state.selectedId && (route.from === state.selectedId || route.to === state.selectedId);
      ctx.beginPath();
      route.points.forEach((point, index) => {
        const screen = screenPoint(point);
        if (index === 0) ctx.moveTo(screen.x, screen.y);
        else ctx.lineTo(screen.x, screen.y);
      });
      // Only the planned shortest path is green (drawn on top by
      // drawPlannedRoute). Every other route — including the destination's
      // other connections — stays bright warm yellow.
      const targetRoute = highlighted && state.routeEnd && (route.from === state.routeEnd || route.to === state.routeEnd);
      ctx.strokeStyle = targetRoute ? "rgba(255, 214, 92, 0.98)"
        : highlighted ? "rgba(242, 205, 126, 0.92)" : "rgba(202, 166, 91, 0.31)";
      ctx.lineWidth = targetRoute ? 2.2 : highlighted ? 1.8 : 0.95;
      // 只有被点亮的航线做辉光；普通航线几十条，逐条模糊是纯浪费。
      if (targetRoute || highlighted) {
        ctx.shadowColor = targetRoute ? "rgba(255, 196, 72, 0.85)" : "rgba(230, 180, 78, 0.8)";
        ctx.shadowBlur = targetRoute ? 6 : 3;
      } else {
        ctx.shadowBlur = 0;
      }
      ctx.stroke();
    }
    ctx.shadowBlur = 0;
  }

  // 已探索标记：本机保存，默认深蓝，可单独选星系色和文字色。
  const EXPLORED_KEY = "koronus:explored-systems";
  let exploredCache = null;
  function exploredSystems() {
    if (exploredCache) return exploredCache;
    try { exploredCache = JSON.parse(localStorage.getItem(EXPLORED_KEY) || "{}") || {}; }
    catch { exploredCache = {}; }
    return exploredCache;
  }
  function saveExploredSystem(id, record) {
    const all = { ...exploredSystems() };
    if (record) all[id] = record;
    else delete all[id];
    exploredCache = all;
    try { localStorage.setItem(EXPLORED_KEY, JSON.stringify(all)); } catch { /* 存满就只保留本次会话 */ }
  }
  function lightenHex(hex, amount = 0.42) {
    const value = String(hex || "").replace("#", "");
    if (value.length !== 6) return "#7d9bff";
    const to = (i) => parseInt(value.slice(i, i + 2), 16);
    const mix = (c) => Math.round(c + (255 - c) * amount).toString(16).padStart(2, "0");
    return `#${mix(to(0))}${mix(to(2))}${mix(to(4))}`;
  }

  // 星系配色：圆点用饱和色，名字沿用旧版较柔和的浅色（旧版更顺眼，别再统一成点色）。
  // 优先级：已探索（自选色）> DLC3 橙 > 殖民地绿 > 可降落红 > 怒焰紫 > 调查蓝 > 隐藏 > DLC > 默认。
  function systemAccent(system) {
    const explored = exploredSystems()[system.id];
    if (explored) {
      // 旧记录存的是偏灰的深蓝，统一升级成克莱因蓝。
      const stored = explored.color || "";
      const color = (!stored || stored.toLowerCase() === "#2447c9") ? "#002FA7" : stored;
      const storedText = explored.textColor || "";
      const labelColor = (!storedText || storedText.toLowerCase() === "#8ea9ff") ? lightenHex(color, 0.5) : storedText;
      return {
        isDlc3: false, isColony: false, isLanding: false, isFuribundus: false, isMystery: false,
        isExplored: true, color, labelColor, halo: "rgba(60, 110, 255, 0.2)",
      };
    }
    const isDlc3 = DLC3_SYSTEM_IDS.has(system.id) && !DLC3_LANDING_RED.has(system.id);
    const isColony = COLONY_SYSTEM_IDS.has(system.id);
    const isLanding = LANDING_SYSTEM_IDS.has(system.id);
    const isFuribundus = system.id === FURIBUNDUS_ID;
    const isMystery = MYSTERY_SYSTEM_IDS.has(system.id);
    // Selecting 可调查 must make a system that is also landable read as blue,
    // not be hidden under the red landing colour.
    const investigateMarker = isMystery && state.capabilityFilters.has("investigate");
    const color = isDlc3 ? "#f29a4b"
      : isColony ? "#6fe08a"
      : (isLanding && !investigateMarker) ? "#ff5a5a"
      : isFuribundus ? "#c77dff"
      : isMystery ? "#4aa8ff"
      : system.hidden ? "#d2a0bd" : system.dlc ? "#ead29a" : "#82e7ff";
    const labelColor = isDlc3 ? "#f7b070"
      : isColony ? "#9cedaa"
      : (isLanding && !investigateMarker) ? "#ff9a9a"
      : isFuribundus ? "#d9a8ff"
      : isMystery ? "#96c9ff"
      : system.hidden ? "#d6a8c0" : system.dlc ? "#d8c49a" : "#c4d0cd";
    const halo = isDlc3 ? "rgba(242, 154, 75, 0.10)"
      : isColony ? "rgba(111, 224, 138, 0.10)"
      : (isLanding && !investigateMarker) ? "rgba(255, 90, 90, 0.10)"
      : isFuribundus ? "rgba(199, 125, 255, 0.12)"
      : isMystery ? "rgba(74, 168, 255, 0.12)"
      : "rgba(130, 231, 255, 0.035)";
    return { isDlc3, isColony, isLanding, isFuribundus, isMystery, color, labelColor, halo };
  }

  function drawSystems(time) {
    // 空闲时把呼吸脉冲和流动虚线定格：低频重绘下继续按时间算会一跳一跳。
    const animTime = state.lowPower ? 0 : time;
    const visibleSystems = data.systems.filter(isSystemVisible);
    for (const system of visibleSystems) {
      const screen = screenPoint(system);
      if (screen.x < -20 || screen.y < -20 || screen.x > state.width + 20 || screen.y > state.height + 20) continue;
      const selected = system.id === state.selectedId;
      const focused = state.focusSystemIds.has(system.id);
      const hovered = system.id === state.hoveredId;
      const { isColony, isFuribundus, color, halo } = systemAccent(system);
      const radius = selected ? 5.2 : focused ? 5.0 : hovered ? 4.5
        : isColony || isFuribundus ? 4.1 : 3.1;

      ctx.beginPath();
      ctx.arc(screen.x, screen.y, radius + (focused ? 9 : 5), 0, Math.PI * 2);
      ctx.fillStyle = focused ? "rgba(255, 196, 92, 0.18)" : halo;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(screen.x, screen.y, radius, 0, Math.PI * 2);
      ctx.fillStyle = color;
      // 平时靠外圈半透明光晕表现亮度；只有选中/悬停这一两个才做真模糊。
      if (selected || hovered) {
        ctx.shadowColor = color;
        ctx.shadowBlur = 16;
      }
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.beginPath();
      ctx.arc(screen.x, screen.y, Math.max(1, radius - 1.4), 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
      ctx.fill();

      if (focused) {
        const pulse = 13 + Math.sin(animTime / 420) * 2.2;
        ctx.beginPath();
        ctx.arc(screen.x, screen.y, pulse, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(255, 196, 92, 0.9)";
        ctx.lineWidth = 1.6;
        ctx.setLineDash([4, 3]);
        ctx.lineDashOffset = -animTime / 90;
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.lineDashOffset = 0;
      }
      if (selected) {
        const pulse = 10 + Math.sin(animTime / 420) * 1.6;
        ctx.beginPath();
        ctx.arc(screen.x, screen.y, pulse, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(130, 231, 255, 0.78)";
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 4]);
        ctx.lineDashOffset = -animTime / 90;
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.lineDashOffset = 0;
      }
    }
  }

  function drawLabels() {
    if (!state.showLabels) {
      window.KoronusText?.setRegions("mapCanvas", []);
      return;
    }
    const occupied = [];
    const labelRegions = [];
    const candidates = data.systems
      // 莱卡德/科摩罗已有剧情标签，跳过补出的伪星系标签，避免“base - 名称”重复。
      .filter((system) => isSystemVisible(system) && !STORY_SYSTEM_DEFS[system.id])
      .map((system) => {
        let priority = system.id === state.selectedId ? 4
          : system.id === state.hoveredId ? 3
          : systemAccent(system).isExplored ? 2
          : 1;
        // 有剧情树的星系名字带下划线，缩小时别先被碰撞挤掉
        if (priority === 1 && hasStoryTree(system.id)) priority = 1.5;
        return { system, priority };
      })
      .sort((a, b) => b.priority - a.priority || a.system.name.localeCompare(b.system.name));

    for (const { system, priority } of candidates) {
      const screen = screenPoint(system);
      if (screen.x < -30 || screen.y < -30 || screen.x > state.width + 30 || screen.y > state.height + 30) continue;
      const selected = system.id === state.selectedId;
      const accent = systemAccent(system);
      const radius = selected ? 5.2 : system.id === state.hoveredId ? 4.5 : 3.1;
      const fontFamily = state.language === "zh" ? "'Microsoft YaHei', sans-serif" : "Georgia, 'Times New Roman', serif";
      const name = systemName(system);
      const breakdown = systemBreakdown(system.id);
      const labelText = breakdown.length
        ? `${name}  ${breakdown.map(({ guid, count }) => `${resourceName(guid)}×${count}`).join(" ")}`
        : name;
      ctx.font = selected ? `600 13px ${fontFamily}` : `11px ${fontFamily}`;
      const textWidth = ctx.measureText(labelText).width;
      const labelWidth = textWidth + 7;
      const labelX = clamp(screen.x - textWidth / 2, 6, Math.max(6, state.width - labelWidth - 6));
      const positions = [];
      for (let row = 0; row < 8; row += 1) {
        positions.push({ x: labelX, y: screen.y + radius + 18 + row * 14 });
      }
      for (let row = 0; row < 8; row += 1) {
        positions.push({ x: labelX, y: screen.y - radius - 12 - row * 14 });
      }

      let placement = null;
      let fallback = null;
      for (const position of positions) {
        const rect = { x: position.x - 3, y: position.y - 11, width: labelWidth, height: 16 };
        if (rect.x < 4 || rect.y < 4 || rect.x + rect.width > state.width - 4 || rect.y + rect.height > state.height - 4) continue;
        if (!fallback) fallback = { ...position, rect };
        const collision = occupied.some((other) =>
          rect.x < other.x + other.width &&
          rect.x + rect.width > other.x &&
          rect.y < other.y + other.height &&
          rect.y + rect.height > other.y,
        );
        if (!collision) {
          placement = { ...position, rect };
          break;
        }
      }
      if (!placement) placement = priority >= 2 ? fallback : null;
      if (!placement) continue;
      occupied.push(placement.rect);
      labelRegions.push({ ...placement.rect, key: `system:${system.id}:name`, fallback: labelText });
      ctx.fillStyle = selected ? "rgba(4, 15, 19, 0.9)" : "rgba(4, 12, 15, 0.68)";
      ctx.fillRect(placement.rect.x, placement.rect.y, placement.rect.width, placement.rect.height);
      ctx.strokeStyle = selected ? "rgba(130, 231, 255, 0.38)" : "rgba(199, 167, 106, 0.16)";
      ctx.lineWidth = 1;
      ctx.strokeRect(placement.rect.x + 0.5, placement.rect.y + 0.5, placement.rect.width - 1, placement.rect.height - 1);
      ctx.fillStyle = accent.labelColor;
      ctx.fillText(labelText, placement.x, placement.y);
      // 有剧情任务树：名字加下划线（已探索用的是删除线，两者可以同时出现）。
      // 用虚线下划线，和标签框自己的实线边框区分开，缩小后也认得出来。
      if (hasStoryTree(system.id)) {
        const nameWidth = ctx.measureText(name).width;
        ctx.save();
        ctx.strokeStyle = "rgba(224, 194, 122, 0.95)";
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 2]);
        // 选中态的光环用过 lineDashOffset 做流动虚线，这里必须归零，
        // 否则下划线会继承那个偏移量，看起来像在「流动」。
        ctx.lineDashOffset = 0;
        ctx.beginPath();
        ctx.moveTo(placement.x + 1.5, placement.y + 3);
        ctx.lineTo(placement.x + nameWidth - 1.5, placement.y + 3);
        ctx.stroke();
        ctx.restore();
      }
      // 已探索：星系名加中划线，和自选的克莱因蓝一起做“已清”标记。
      if (accent.isExplored) {
        const width = ctx.measureText(labelText).width;
        ctx.strokeStyle = ctx.fillStyle;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(placement.x, placement.y - 4);
        ctx.lineTo(placement.x + width, placement.y - 4);
        ctx.stroke();
      }
    }
    window.KoronusText?.setRegions("mapCanvas", labelRegions);
  }

  // 星系之间的紫色指引箭头：数据里这两点没有 native 航线，属于手工补的
  // 走向提示，画法与剧情入口那条紫箭头共用 strokePurpleArrow()。
  const SYSTEM_ARROWS = [
    { from: "porta-septentum-gate1", to: "necronsystem-1" },
  ];

  // 紫色箭头本体：起点 → 箭尖，尾部细线 + 三角箭尖，和剧情入口连线同一套配色。
  function strokePurpleArrow(startX, startY, tipX, tipY, hovered) {
    const head = hovered ? 12 : 10;
    const wing = head * 0.46;
    const dx = tipX - startX;
    const dy = tipY - startY;
    const dirLen = Math.hypot(dx, dy) || 1;
    const nx = dx / dirLen;
    const ny = dy / dirLen;
    const stroke = hovered ? "rgba(206, 164, 255, 0.98)" : "rgba(178, 126, 236, 0.78)";
    ctx.save();
    ctx.beginPath();
    ctx.setLineDash([]);
    ctx.lineDashOffset = 0;
    ctx.moveTo(startX, startY);
    ctx.lineTo(tipX - nx * (head - 1), tipY - ny * (head - 1));
    ctx.lineCap = "round";
    ctx.strokeStyle = stroke;
    ctx.lineWidth = hovered ? 2 : 1.5;
    ctx.stroke();
    const baseX = tipX - nx * head;
    const baseY = tipY - ny * head;
    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    ctx.lineTo(baseX - ny * wing, baseY + nx * wing);
    ctx.lineTo(baseX + ny * wing, baseY - nx * wing);
    ctx.closePath();
    ctx.fillStyle = stroke;
    ctx.fill();
    ctx.restore();
  }

  function drawSystemArrows() {
    for (const arrow of SYSTEM_ARROWS) {
      const from = systemsById.get(arrow.from);
      const to = systemsById.get(arrow.to);
      if (!from || !to) continue;
      if (!isSystemVisible(from) || !isSystemVisible(to)) continue;
      const start = screenPoint(from);
      const end = screenPoint(to);
      const dx = end.x - start.x;
      const dy = end.y - start.y;
      const length = Math.hypot(dx, dy);
      if (length < 24) continue;
      const ux = dx / length;
      const uy = dy / length;
      // 两端的留白：起点只让开圆点；箭尖这一头如果是从下往上射，名字标签就挂在
      // 圆点正下方（drawLabels 的首选位是 y+半径+7 起、高 16），14px 会正好扎进
      // 标签里，所以竖着进场时把箭尖退到标签下面。
      const tipGap = uy < -0.4 ? 30 : 14;
      strokePurpleArrow(
        start.x + ux * 9,
        start.y + uy * 9,
        end.x - ux * tipGap,
        end.y - uy * tipGap,
        false,
      );
    }
  }

  function drawStoryLocations() {
    const storyRegions = [];
    // 剧情入口同样受 DLC 筛选控制：关掉 DLC4 时「亡者行军」不该留在星图上。
    const points = storyScreenPoints().filter((point) => state.dlcs.has(storyDlcId(point.location)));

    // Purple link from an anchored entry back to the system it belongs to.
    for (const point of points) {
      if (!point.anchored) continue;
      const hovered = point.location.id === state.hoveredStoryId;
      // Stop the stroke at the star's rim instead of drawing over the node.
      const lineX = point.x - point.anchorX;
      const lineY = point.y - point.anchorY;
      const length = Math.hypot(lineX, lineY);
      if (length < 12) continue;
      const ux = lineX / length;
      const uy = lineY / length;
      // 竖直连线（阿特拉斯边际 → 科摩罗）会正好从名字标签穿过去，箭头往里
      // 收就会被标签盖住；这种走线把箭头顶端放到标签下沿之外。
      const gap = Math.abs(uy) > 0.5 ? 27 : 14;
      // 方向：默认从所属星系指向剧情入口；莱卡德反过来，箭头画在怒焰那一端。
      const flip = point.location.id === "rykad";
      let startX;
      let startY;
      let tipX;
      let tipY;
      if (flip) {
        // 莱卡德 → 怒焰：起点在莱卡德圆点下缘，箭头收在怒焰星系圆点外
        startX = point.x - ux * 13;
        startY = point.y - uy * 13;
        tipX = point.anchorX + ux * 11;
        tipY = point.anchorY + uy * 11;
      } else {
        startX = point.anchorX + ux * 9;
        startY = point.anchorY + uy * 9;
        tipX = point.x - ux * gap;
        tipY = point.y - uy * gap;
      }
      strokePurpleArrow(startX, startY, tipX, tipY, hovered);
    }

    for (const { location, x, y } of points) {
      const hovered = location.id === state.hoveredStoryId;
      const ship = storyIsShip(location);

      if (ship) {
        const image = storyIconImages[location.id];
        const scale = STORY_ICON_SCALES[location.id] || 1;
        const width = (hovered ? 104 : 96) * scale;
        const height = width * (image.naturalHeight / image.naturalWidth);
        // Dark plate keeps the line-art readable over the map's own texture.
        ctx.save();
        ctx.fillStyle = "rgba(4, 12, 15, 0.86)";
        ctx.fillRect(x - width / 2 - 6, y - height / 2 - 6, width + 12, height + 12);
        ctx.strokeStyle = hovered ? "rgba(130, 231, 255, 0.9)" : "rgba(199, 167, 106, 0.55)";
        ctx.lineWidth = 1;
        ctx.strokeRect(x - width / 2 - 5.5, y - height / 2 - 5.5, width + 11, height + 11);
        ctx.drawImage(image, x - width / 2, y - height / 2, width, height);
        ctx.restore();
      } else {
        ctx.save();
        ctx.beginPath();
        ctx.arc(x, y, hovered ? 13 : 10, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(7, 17, 21, 0.9)";
        ctx.fill();
        ctx.strokeStyle = hovered ? "#82e7ff" : "rgba(199, 167, 106, 0.8)";
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.translate(x, y);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = hovered ? "#82e7ff" : "#c7a76a";
        ctx.fillRect(-3.5, -3.5, 7, 7);
        ctx.restore();
      }

      const labelY = y + (ship
        ? ((hovered ? 104 : 96) * (STORY_ICON_SCALES[location.id] || 1)
          * (storyIconImages[location.id].naturalHeight / storyIconImages[location.id].naturalWidth)) / 2 + 10
        : 15);
      const fontFamily = state.language === "zh" ? "'Microsoft YaHei', sans-serif" : "Georgia, serif";
      ctx.font = `11px ${fontFamily}`;
      const textWidth = ctx.measureText(storyName(location)).width;
      const labelKey = `story:${location.id}:${location.mapLabel ? "mapName" : "name"}`;
      storyRegions.push({ x: x - textWidth / 2 - 4, y: labelY, width: textWidth + 8, height: 17, key: labelKey, fallback: storyName(location) });
      ctx.fillStyle = "rgba(4, 12, 15, 0.82)";
      ctx.fillRect(x - textWidth / 2 - 4, labelY, textWidth + 8, 17);
      ctx.fillStyle = hovered ? "#dff8ff" : "#d8c49a";
      ctx.textAlign = "center";
      ctx.fillText(storyName(location), x, labelY + 12);
      ctx.textAlign = "start";
    }
    const existing = window.KoronusText?.getRegions("mapCanvas") || [];
    window.KoronusText?.setRegions("mapCanvas", [...existing, ...storyRegions]);
  }

  // 星图不是游戏，不需要每秒按屏幕刷新率重画 144 次。没有交互、没有动画时
  // 降到每 200ms 一帧；鼠标一动 / 缩放 / 拖拽立刻回到满帧，所以操作手感不变。
  const IDLE_FRAME_MS = 200;
  const INTERACT_HOLD_MS = 1200;

  function mapBusy(time) {
    return state.dragging
      || state.zoomActive
      || state.pointers.size > 0
      || time - state.lastInteract < INTERACT_HOLD_MS;
  }

  function nextFrame(time, busy) {
    if (busy) {
      requestAnimationFrame(draw);
      return;
    }
    clearTimeout(state.idleTimer);
    state.idleTimer = setTimeout(() => requestAnimationFrame(draw), IDLE_FRAME_MS);
  }

  // 松手 / 缩放结束后唤醒一帧。
  function wakeFrame() {
    state.lastInteract = 0;
    clearTimeout(state.idleTimer);
    requestAnimationFrame(draw);
  }

  function draw(time) {
    const busy = mapBusy(time) || Boolean(state.focusAnimation);
    state.lowPower = !busy;
    // The sector map sits behind the full-screen location view. Keep the rAF
    // alive but skip all canvas work while that overlay is open, otherwise two
    // maps repaint every frame and the visible one loses headroom on wheel zoom.
    if (document.body.classList.contains("location-open")) {
      nextFrame(time, busy);
      return;
    }
    stepSystemFocus(time);
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
    ctx.clearRect(0, 0, state.width, state.height);
    syncMapLayer();
    drawRoutes();
    // 手工补的星系箭头压在航线和星系圆点之间：不挡名字，也不压住节点。
    drawSystemArrows();
    drawPlannedRoute();
    drawSystems(time);
    drawLabels();
    drawStoryLocations();
    window.KoronusAnnotations?.draw(ctx, markerPoint, "mapCanvas", "sector");
    nextFrame(time, busy);
  }

  function hitTest(screenX, screenY) {
    let nearest = null;
    let nearestDistance = 22;
    for (const system of data.systems) {
      if (!isSystemVisible(system)) continue;
      const screen = screenPoint(system);
      const distance = Math.hypot(screen.x - screenX, screen.y - screenY);
      if (distance < nearestDistance) {
        nearest = system;
        nearestDistance = distance;
      }
    }
    return nearest;
  }

  function hitStory(screenX, screenY) {
    const hit = storyScreenPoints()
      .filter((point) => state.dlcs.has(storyDlcId(point.location)))
      .find((point) => {
        const ship = storyIsShip(point.location);
        const scale = STORY_ICON_SCALES[point.location.id] || 1;
        const image = storyIconImages[point.location.id];
        const iconWidth = 96 * scale;
        const iconHeight = ship && image
          ? iconWidth * (image.naturalHeight / image.naturalWidth)
          : 0;
        const radiusX = ship ? iconWidth / 2 + 6 : 18;
        const radiusY = ship ? iconHeight / 2 + 6 : 18;
        const dx = (screenX - point.x) / radiusX;
        const dy = (screenY - point.y) / radiusY;
        return dx * dx + dy * dy <= 1;
      });
    return hit?.location || null;
  }

  function setSidebar(open) {
    sidebar.classList.toggle("closed", !open);
    stage.classList.toggle("sidebar-collapsed", !open);
    document.getElementById("panelToggle").setAttribute("aria-expanded", String(open));
    document.getElementById("sidebarReopen").setAttribute("aria-expanded", String(open));
    if (!state.hasInteracted) fitView();
  }

  function resultFavoriteKey(result) {
    const target = result.target;
    if (target.itemId) return `item:${target.itemId}`;
    if (target.nodeId) return `node:${target.id}:${target.nodeId}`;
    if (target.kind === "system" || target.kind === "story" || target.kind === "map") return `${target.kind}:${target.id}`;
    if (target.kind === "sublocation") return `sublocation:${target.id}`;
    return result.key;
  }

  function renderSystemItem(system) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "system-item";
    button.setAttribute("role", "listitem");
    button.dataset.systemId = system.id;
    if (system.dlc) button.classList.add("dlc");
    if (DLC3_SYSTEM_IDS.has(system.id)) button.classList.add("dlc3-colony");
    if (LANDING_SYSTEM_IDS.has(system.id)) button.classList.add("landing-system");
    if (COLONY_SYSTEM_IDS.has(system.id)) button.classList.add("colony-system");
    if (system.hidden) button.classList.add("hidden-system");
    if (system.id === state.selectedId) button.classList.add("active");

    const node = document.createElement("span");
    node.className = "system-node";
    const text = document.createElement("span");
    text.className = "system-item-text";
    const name = document.createElement("span");
    name.className = "system-item-name";
    name.textContent = systemName(system);
    window.KoronusText?.mark(name, system.storyId ? `story:${system.storyId}:name` : `system:${system.id}:name`, name.textContent);
    text.append(name);
    const breakdown = systemBreakdown(system.id);
    if (breakdown.length) {
      const chips = document.createElement("span");
      chips.className = "system-item-resources";
      breakdown.forEach(({ guid, count }) => {
        const chip = document.createElement("span");
        chip.className = "system-resource-chip";
        chip.textContent = `${resourceName(guid)}×${count}`;
        chips.append(chip);
      });
      text.append(chips);
    }
    // 货物的角标和资源同一行下标：勾了哪几种就只显示哪几种。
    const cargoRows = systemCargoBreakdown(system);
    if (cargoRows.length) {
      const chips = document.createElement("span");
      chips.className = "system-item-resources system-item-cargo";
      cargoRows.forEach(({ name, pct }) => {
        const chip = document.createElement("span");
        chip.className = "system-resource-chip cargo-chip";
        chip.textContent = `${name} ${Math.round(pct * 10) / 10}%`;
        chips.append(chip);
      });
      text.append(chips);
    }
    button.append(node, text);
    // 名字里已经带「DLC2 - / DLC3 -」前缀时，右侧再挂一个相同的角标就是重复信息，直接省掉。
    // 「隐藏」标记不是 DLC 标签，照旧显示。
    const nameText = name.textContent || "";
    const dlcTagInName = Boolean(system.dlc) && (nameText.startsWith(`${system.dlc} - `) || nameText.startsWith(`${system.dlc} `));
    if (system.hidden || (system.dlc && !dlcTagInName)) {
      const badge = document.createElement("span");
      badge.className = "dlc-badge";
      badge.textContent = system.hidden ? ui("hiddenShort") : system.dlc;
      button.append(badge);
    }
    button.addEventListener("click", () => {
      activateSystem(system.id, true);
      if (window.innerWidth <= 900) setSidebar(false);
    });
    systemList.append(button);
  }

  function renderList() {
    const query = normalizedSearch(state.query.trim());
    systemList.replaceChildren();
    if (!query) {
      let filtered = data.systems.filter((system) => isSystemVisible(system) && (!state.favoritesOnly || window.KoronusFavorites?.has(`system:${system.id}`)));
      if (state.resourceFilters.size || state.cargoFilters.size) {
        const cargoActive = state.cargoFilters.size > 0;
        filtered = filtered.slice().sort((a, b) => {
          // 勾了货物就先按货物总量排：货物占比差 0.05 以下算持平，避免浮点抖动。
          if (cargoActive) {
            const cargoDiff = systemCargoTotal(b) - systemCargoTotal(a);
            if (Math.abs(cargoDiff) > 0.05) return cargoDiff;
          }
          const totalDiff = systemResourceTotal(b.id) - systemResourceTotal(a.id);
          if (totalDiff !== 0) return totalDiff;
          return systemName(a).localeCompare(systemName(b), state.language === "zh" ? "zh-CN" : "en");
        });
      }
      filtered.forEach(renderSystemItem);
      if (!filtered.length) {
        const empty = document.createElement("div");
        empty.className = "empty-list";
        empty.textContent = ui(state.favoritesOnly ? "noFavorites" : "noSearchResults");
        systemList.append(empty);
      }
      visibleCount.textContent = `${filtered.length} / ${data.systems.length}`;
      if (systemCount) systemCount.textContent = String(data.systems.length);
      return;
    }

    const typeOrder = { system: 0, story: 1, enemy: 2, map: 3, achievement: 4, sublocation: 5, node: 6, item: 7, trait: 7 };
    const matches = buildSearchIndex()
      .filter((result) => state.dlcs.has(result.dlc) && (!state.favoritesOnly || window.KoronusFavorites?.has(resultFavoriteKey(result))))
      .filter((result) => searchResultMatches(result, query))
      .sort((a, b) => typeOrder[a.type] - typeOrder[b.type] || a.title[state.language].localeCompare(b.title[state.language], state.language === "zh" ? "zh-CN" : "en"))
      .slice(0, 250);
    for (const result of matches) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "search-result-card";
      button.setAttribute("role", "listitem");
      const copy = document.createElement("span");
      copy.className = "search-result-copy";
      const title = document.createElement("span");
      title.className = "search-result-title";
      title.textContent = window.KoronusText?.label(result.key, state.language, result.title[state.language]) || result.title[state.language];
      window.KoronusText?.mark(title, result.key, title.textContent);
      const context = document.createElement("span");
      context.className = "search-result-context";
      context.textContent = result.context[state.language];
      copy.append(title);
      if (context.textContent) copy.append(context);
      const type = document.createElement("span");
      type.className = "search-result-type";
      type.dataset.type = result.type;
      type.textContent = ui(`searchType${result.type[0].toUpperCase()}${result.type.slice(1)}`);
      button.dataset.type = result.type;
      button.append(copy, type);
      button.addEventListener("click", () => openSearchResult(result));
      systemList.append(button);
    }
    if (!matches.length) {
      const empty = document.createElement("div");
      empty.className = "empty-list";
      empty.textContent = ui("noSearchResults");
      systemList.append(empty);
    }
    visibleCount.textContent = `${matches.length} / ${buildSearchIndex().length}`;
    if (systemCount) systemCount.textContent = String(matches.length);
  }

  function addTag(text, className) {
    const tag = document.createElement("span");
    tag.className = `detail-tag${className ? ` ${className}` : ""}`;
    tag.textContent = text;
    document.getElementById("detailTags").append(tag);
  }

  // Native capability flags, derived from the same extracted data that colors
  // the sector map: landing maps, "?" investigation events, colony systems,
  // and systems with at least one confirmed space battle.
  function systemCapabilities(system) {
    return {
      landing: LANDING_SYSTEM_IDS.has(system.id),
      investigate: MYSTERY_SYSTEM_IDS.has(system.id),
      colony: COLONY_SYSTEM_IDS.has(system.id),
      spacebattle: SPACE_BATTLE_SYSTEM_IDS.has(system.id),
      storytree: hasStoryTree(system.id),
    };
  }

  // 星系内天体：只列原生星球 / 异常现象，不含「战利品」这类事件触发器。
  // 颜色按玩家实际能做的事区分：可降落红、可调查蓝、其余黄。
  function systemBodyNodes(system) {
    const full = fullSystemOf(system);
    return (full.nodes || []).filter((node) => node && (node.type === "planet" || node.type === "anomaly"));
  }

  // 海战点在海战索引里按 `<systemId>|<nodeId>` 登记。这里同时尝试地图记录 id
  // 和完整地点数据 id，避免剧情星系 / 别名星系查不到自己的海战。
  function isSpaceBattleNode(system, node) {
    if (!system || !node || !node.id) return false;
    const full = fullSystemOf(system);
    const ids = new Set([system.id, system.systemId, full && full.id].filter(Boolean));
    for (const id of ids) {
      if (SPACE_BATTLE_NODE_KEYS.has(`${id}|${node.id}`)) return true;
    }
    return false;
  }

  function systemBodyName(node) {
    const zh = (node.name && (node.name.zh || node.name.en)) || node.internalName || node.id || "";
    const en = (node.name && (node.name.en || node.name.zh)) || node.internalName || node.id || "";
    const primary = state.language === "zh" ? zh : en;
    if (!state.bilingual) return primary;
    const secondary = state.language === "zh" ? en : zh;
    return secondary && secondary !== primary ? `${primary} · ${secondary}` : primary;
  }

  function systemBodyStatus(node) {
    if ((Array.isArray(node.landings) && node.landings.length) || node.mapId) return "landing";
    if ((window.KORONUS_INVESTIGATION_NODES || {})[node.id]) return "investigate";
    // 手填在 investigation-points.js 里的单点记录（对象，不是按系统存的数组）
    // 同样算可调查点，否则列表里只有画布的 ? 角标、行状态还是普通星球。
    const pointRecord = (window.KORONUS_INVESTIGATION_POINTS || {})[node.id];
    if (pointRecord && !Array.isArray(pointRecord)) return "investigate";
    return "ordinary";
  }

  // 与 systemBodyResourceText 使用同一套 guid 判定，避免把货舱杂物算成殖民地资源。
  function systemBodyHasColonyResources(node) {
    return (node.resources || []).some((res) => {
      const guid = res.blueprintGuid || (res.source && res.source.itemGuid) || "";
      return Boolean(guid && colonyResourceByGuid.has(guid));
    });
  }

  // 悬浮框和点击弹框共用的展示顺序：
  // 可降落 → 可调查 → 有殖民地资源 → 异常现象 → 其他。
  function systemBodyRank(node) {
    const status = systemBodyStatus(node);
    if (status === "landing") return 0;
    if (status === "investigate") return 1;
    if (systemBodyHasColonyResources(node)) return 2;
    if (node.type === "anomaly") return 3;
    return 4;
  }

  function buildSystemBodies(system, variant) {
    const allNodes = systemBodyNodes(system);
    // 星球 / 普通异常与海战分开列：海战是异常节点的一种，但它是可进入的
    // 舰队战，不应混在“星球与异常”清单里，也不该沿用可调查点的蓝色。
    const bodyNodes = allNodes
      .filter((node) => !isSpaceBattleNode(system, node))
      .map((node, index) => ({ node, index }))
      .sort((a, b) => systemBodyRank(a.node) - systemBodyRank(b.node) || a.index - b.index)
      .map((entry) => entry.node);
    const battleNodes = allNodes.filter((node) => isSpaceBattleNode(system, node));
    if (!bodyNodes.length && !battleNodes.length) return null;
    const wrap = document.createElement("div");
    wrap.className = `system-bodies${variant === "tooltip" ? " system-bodies--tooltip" : ""}`;

    const appendRows = (nodes, isBattle) => {
      const list = document.createElement("div");
      list.className = `system-bodies-list${isBattle ? " system-bodies-list--battle" : ""}`;
      for (const node of nodes) {
        const status = systemBodyStatus(node);
        const row = document.createElement("div");
        row.className = `system-body-row is-${status}${isBattle ? " is-spacebattle" : ""}`;
        row.title = isBattle ? ui("spaceBattlesSection")
          : status === "landing" ? ui("hasLandingTag")
          : status === "investigate" ? ui("hasInvestigateTag") : "";
        const name = document.createElement("span");
        name.className = "system-body-name";
        name.textContent = systemBodyName(node);
        row.append(name);
        const resourceText = systemBodyResourceText(node);
        if (resourceText) {
          const resource = document.createElement("span");
          resource.className = "system-body-resource";
          resource.textContent = state.language === "zh" ? `（${resourceText}）` : ` (${resourceText})`;
          row.append(resource);
        }
        list.append(row);
      }
      wrap.append(list);
    };

    if (bodyNodes.length) {
      const title = document.createElement("div");
      title.className = "system-bodies-title";
      title.textContent = ui("systemBodies");
      wrap.append(title);
      appendRows(bodyNodes, false);
    }
    if (battleNodes.length) {
      if (bodyNodes.length) {
        const divider = document.createElement("div");
        divider.className = "system-bodies-divider";
        divider.setAttribute("role", "separator");
        wrap.append(divider);
      }
      const subtitle = document.createElement("div");
      subtitle.className = "system-bodies-subtitle";
      subtitle.textContent = ui("spaceBattlesSection");
      wrap.append(subtitle);
      appendRows(battleNodes, true);
    }
    return wrap;
  }

  // Per-system resource readout: colony resources (Flogiston/Adamantine/...)
  // from native star-system POI nodes, and equipment found in that system's
  // caches. Unique gear is named; set/non-unique gear is summarized as cargo %.
  const RESOURCE_INDEX = () => window.RESOURCE_INDEX || {};
  const EQUIPMENT_ORIGINS = () => window.KORONUS_EQUIPMENT_ORIGINS || window.EQUIPMENT_ORIGINS || {};

  // Colony resources that carry a native blueprint guid (the extractable star
  // chart resources: Rations / Plasteel / Xenotech / Flogiston / Adamantine /
  // Promethium). Chemicals/People/etc. are project-derived without a guid.
  const COLONY_RESOURCES = (RESOURCE_INDEX().resources || []).filter((entry) => entry.guid);
  const colonyResourceByGuid = new Map(COLONY_RESOURCES.map((entry) => [entry.guid, entry]));

  // systemId -> Map(guid -> total count), aggregated from native POI nodes.
  const systemResourceCounts = new Map();
  for (const system of (window.KORONUS_LOCATION_DATA?.systems || [])) {
    const counts = new Map();
    for (const node of system.nodes || []) {
      for (const resource of node.resources || []) {
        const guid = resource.blueprintGuid || (resource.source && resource.source.itemGuid) || "";
        if (!colonyResourceByGuid.has(guid)) continue;
        counts.set(guid, (counts.get(guid) || 0) + (Number(resource.count) || 1));
      }
    }
    if (counts.size) systemResourceCounts.set(system.id, counts);
  }

  function systemBreakdown(systemId) {
    const counts = systemResourceCounts.get(systemId);
    if (!counts || !state.resourceFilters.size) return [];
    return [...state.resourceFilters]
      .map((guid) => ({ guid, count: counts.get(guid) || 0 }))
      .filter((entry) => entry.count > 0);
  }

  function systemResourceTotal(systemId) {
    return systemBreakdown(systemId).reduce((sum, entry) => sum + entry.count, 0);
  }

  // ---- 货物（cargo）--------------------------------------------------------
  // 货物和殖民地资源是两套东西：资源是星球上的可开采产出（带 blueprint guid），
  // 货物是箱子/敌人身上的物品按 cargoType 折算出来的货舱占比。这里把它们做成
  // 同一个交互：勾选种类 → 星系详情“货物统计”、左侧列表排序、列表里的角标
  // 都只看勾选的种类。
  // 虚空战利品：游戏里 m_Origin 是 SpaceXxx 的舰船残骸货物，和「异形造物」是
  // 平级的独立类别（只有舰船商人收）。它们只能来自打爆舰船的战利品表，所以
  // 单独成组，不并进异形造物/异端造物。
  const VOID_LOOT = {
    "混沌造物": { zh: "虚空异端战利品", en: "Void Heretic Salvage" },
    "Chaos Artefacts": { zh: "虚空异端战利品", en: "Void Heretic Salvage" },
    "艾达灵族造物": { zh: "虚空艾达灵族战利品", en: "Void Aeldari Salvage" },
    "Aeldari Artefacts": { zh: "虚空艾达灵族战利品", en: "Void Aeldari Salvage" },
    "黑暗灵族造物": { zh: "虚空黑暗灵族战利品", en: "Void Drukhari Salvage" },
    "Drukhari Artefacts": { zh: "虚空黑暗灵族战利品", en: "Void Drukhari Salvage" },
    "太空死灵造物": { zh: "虚空太空死灵战利品", en: "Void Necron Salvage" },
    "Necron Artefacts": { zh: "虚空太空死灵战利品", en: "Void Necron Salvage" },
  };
  const CARGO_MERGE = { "混沌": "异端造物" };

  function cargoTypeLabel(item) {
    const type = item && item.cargoType ? item.cargoType : {};
    let name = type[state.language] || type.zh || type.en || "";
    const voidName = VOID_LOOT[name] || VOID_LOOT[type.zh] || VOID_LOOT[type.en];
    if (voidName) return state.language === "en" ? voidName.en : voidName.zh;
    if (state.language === "zh" && CARGO_MERGE[name]) name = CARGO_MERGE[name];
    return name;
  }

  // 与星系详情里的“货物统计”完全同一条判定：带名字的装备（非常见品质、
  // 有独立特效、或标了 unique）进“独特装备”，其余带货舱占比的才算货物。
  function itemIsUniqueGear(item) {
    if (!item) return false;
    const uuidKey = String(item.uuid || item.id || "").toLowerCase();
    let slotSource = item.equipmentType || null;
    if (!slotSource) {
      const detail = (window.KORONUS_ITEM_DETAILS || {}).items?.[uuidKey];
      if (detail && detail.equipmentType) slotSource = detail.equipmentType;
    }
    const isEquipment = item.equipment === true || item.type === "equipment" || Boolean(slotSource);
    if (!isEquipment) return false;
    const slot = String((slotSource && (slotSource[state.language] || slotSource.zh || slotSource.en)) || "");
    const consumable = /^(可用|医疗包|手雷|usable|medikit|grenade)$/i.test(slot);
    if (consumable) return false;
    const flags = item.flags || [];
    const rarity = (window.KORONUS_ITEM_RARITY?.rarity || {})[uuidKey] || "";
    const hasOwnEffect = Array.isArray(item.effects)
      && item.effects.some((effect) => effect && (effect.name || effect.description));
    return rarity === "Unique"
      || (rarity && rarity !== "Common")
      || item.unique === true
      || flags.includes("unique")
      || flags.includes("unique_item")
      || hasOwnEffect;
  }

  // 货物视图里的固定顺序（用户指定，不按数值大小打乱）。
  const CARGO_ORDER = [
    "神圣礼物", "异形造物", "异端造物", "机械修会造物", "近战武器",
    "远程武器", "护甲套组", "制服套组", "舰船组件", "珠宝",
    "口粮", "燃料", "杂项",
    "虚空艾达灵族战利品", "虚空黑暗灵族战利品", "虚空太空死灵战利品", "虚空异端战利品",
  ];
  const CARGO_RANK = new Map(CARGO_ORDER.map((name, index) => [name, index]));
  function cargoRank(name) {
    const rank = CARGO_RANK.get(name);
    return rank === undefined ? CARGO_ORDER.length : rank;
  }

  // systemId -> Map(种类名 -> 货舱占比合计)。第一次访问时按需汇总并缓存。
  const systemCargoSums = new Map();

  function systemCargoMap(system) {
    if (!system) return new Map();
    if (systemCargoSums.has(system.id)) return systemCargoSums.get(system.id);
    const sums = new Map();
    // 同一件物品可能同时出现在星球箱子和地图箱子里，按 uuid+名字去重，
    // 保证侧栏角标和星系详情里的“货物统计”是同一个数。
    const seenItems = new Set();
    const eat = (item) => {
      if (!item || itemIsUniqueGear(item)) return;
      const uuid = String(item.uuid || item.id || "");
      const key = `${uuid}|${item.name?.en || item.name?.zh || ""}`;
      if (seenItems.has(key)) return;
      seenItems.add(key);
      const pct = Number(item.cargoVolumePercent);
      if (!(pct > 0)) return;
      const name = cargoTypeLabel(item);
      if (!name) return;
      sums.set(name, (sums.get(name) || 0) + pct * (Number(item.quantity) || 1));
    };
    const full = fullSystemOf(system);
    for (const node of full.nodes || []) {
      for (const item of node.items || []) eat(item);
    }
    const enemyMaps = (window.KORONUS_MAP_ENEMIES && window.KORONUS_MAP_ENEMIES.maps) || {};
    for (const map of systemResourceMaps(system)) {
      for (const node of map.nodes || []) {
        for (const item of node.items || []) eat(item);
      }
      for (const enemy of enemyMaps[map.id] || []) {
        for (const item of enemy.drops || []) eat(item);
      }
    }
    // 海战战利品：打爆舰船掉的东西（灵骨碎片、幽灵船板…），按节点所在星系归属。
    const battles = (window.KORONUS_SPACE_COMBATS && window.KORONUS_SPACE_COMBATS.battles) || {};
    const spaceIds = new Set([system.id, system.systemId, full.id].filter(Boolean));
    for (const battle of Object.values(battles)) {
      if (!spaceIds.has(battle.systemId)) continue;
      for (const item of battle.loot || []) eat(item);
    }
    systemCargoSums.set(system.id, sums);
    return sums;
  }

  function systemCargoBreakdown(system) {
    const sums = systemCargoMap(system);
    if (!sums.size || !state.cargoFilters.size) return [];
    return [...state.cargoFilters]
      .map((name) => ({ name, pct: sums.get(name) || 0 }))
      .filter((entry) => entry.pct > 0)
      .sort((a, b) => cargoRank(a.name) - cargoRank(b.name));
  }

  function systemCargoTotal(system) {
    return systemCargoBreakdown(system).reduce((sum, entry) => sum + entry.pct, 0);
  }

  // 全星区的种类清单：按 CARGO_ORDER 的固定顺序，未列出的一律排到后面（按总量）。
  let cargoCategoryRanking = null;
  function cargoCategories() {
    if (cargoCategoryRanking) return cargoCategoryRanking;
    const totals = new Map();
    for (const system of data.systems || []) {
      for (const [name, pct] of systemCargoMap(system)) {
        totals.set(name, (totals.get(name) || 0) + pct);
      }
    }
    cargoCategoryRanking = [...totals.entries()]
      .sort((a, b) => cargoRank(a[0]) - cargoRank(b[0])
        || b[1] - a[1]
        || a[0].localeCompare(b[0], "zh"));
    return cargoCategoryRanking;
  }

  function resourceName(guid, fallback) {
    const resources = RESOURCE_INDEX().resources || [];
    const match = resources.find((r) => r.guid && r.guid === guid);
    if (match) return match.name?.[state.language] || match.name?.zh || match.name?.en || fallback;
    return fallback || "";
  }

  // 单个星球上的殖民地资源。只认带原生 blueprint guid 的可开采资源，
  // 货舱里的 PlasmaBattery_cargo 这类杂物不会被当成殖民地资源。
  function systemBodyResourceText(node) {
    const counts = new Map();
    for (const res of node.resources || []) {
      const guid = res.blueprintGuid || (res.source && res.source.itemGuid) || "";
      if (!guid || !colonyResourceByGuid.has(guid)) continue;
      const fallback = res.name?.[state.language] || res.name?.zh || res.name?.en || res.internalName || "";
      const name = resourceName(guid, fallback);
      if (!name) continue;
      counts.set(name, (counts.get(name) || 0) + (Number(res.count) || 1));
    }
    return [...counts].map(([name, count]) => `${name}×${count}`).join("、");
  }

  // `system` here is the map-data record (no nodes). Full node/resource data
  // lives in KORONUS_LOCATION_DATA.systems under the same id.
  function fullSystemOf(system) {
    return (window.KORONUS_LOCATION_DATA?.systems || []).find((s) => s.id === system.id || s.id === system.systemId) || system;
  }

  function systemResourceMaps(system) {
    const maps = window.KORONUS_LOCATION_DATA?.maps || [];
    const ids = new Set([system.id, system.systemId].filter(Boolean));
    // 剧情星系的地图不挂 systemId，而是散在 storyLocation 的子地点 mapIds
    // 以及 parentLocationId 上；一并纳入，装备/货物统计才不会为空。
    const story = system.storyId
      ? (window.KORONUS_LOCATION_DATA?.storyLocations || []).find((entry) => entry && entry.id === system.storyId)
      : null;
    const storyMapIds = new Set();
    if (story) {
      if (story.mapId) storyMapIds.add(story.mapId);
      for (const sub of story.sublocations || []) {
        for (const mapId of sub.mapIds || []) storyMapIds.add(mapId);
      }
    }
    return maps.filter((m) => ids.has(m.systemId) || ids.has(m.parentSystemId)
      || storyMapIds.has(m.id) || (story && m.parentLocationId === story.id));
  }

  // 调查点奖励文本里只有“获得 X ×N”这种自然语言，装备名要先解析出来才能
  // 进装备统计和搜索。货舱、废料、利润因子、声望这些不是装备，直接跳过。
  const REWARD_NON_GEAR = /^(废料|利润因子|经验|声望|影响|燃料|口粮|殖民地资源|特性|特质|技能检定|Loot|Scrap|Waste|Profit|Reputation|Experience|Fuel|Rations|Colony|Trait)/;
  function extractRewardEquipment(text) {
    const out = [];
    const seen = new Set();
    const src = String(text || "");
    // 一句奖励常见「获得 A ×1、B ×1」「获得货舱：A ×3、B ×2」这种一次「获得」
    // 带多件物品的写法；旧正则要求每件物品前都必须再出现一次「获得/Gain」，
    // 顿号之后的第二件以后全部漏抓（强化战靴就是这样搜不到的）。这里先按
    // 「获得/Gain」切出奖励子句，再按顿号/逗号拆成单件，数量可选。
    const clauseRe = /(?:获得(?:战利品|货舱|物品|装备|奖励|特性|特质)?|Gain(?:ed)?(?:\s+(?:loot|gear|items?))?)\s*[:：]?\s*([^\n。；;]*)/gi;
    let match;
    while ((match = clauseRe.exec(src))) {
      let body = match[1].replace(/^[【\[][^】\]]*[】\]]\s*/, "");
      // 「消耗资源」「利润因子 / 声望 / 经验」是代价或数值，不是装备，从这里截断。
      body = body.split(/(?:消耗|Consume|殖民地资源|Colony\s+resource|利润因子|Profit\s+Factor|声望|Reputation|经验|Experience|废料|Scrap|Waste|燃料|Fuel|口粮|Rations|技能检定|Skill\s+check)/i)[0];
      const trimmed = body.trim();
      if (!trimmed || /^(特性|特质|Trait)/i.test(trimmed)) continue;
      for (const raw of trimmed.split(/[、,，；;]|\s+and\s+/i)) {
        let name = raw.trim()
          .replace(/^[【\[]?随机[】\]]?\s*/, "")
          .replace(/^\[[^\]]*\]\s*/, "")
          .replace(/^获得|^Gain/i, "")
          .replace(/^(?:战利品|货舱|物品|装备|奖励)\s*[:：]\s*/, "")
          .replace(/^[:：\s]+/, "");
        const qtyMatch = name.match(/\s*(?:×|x|X)\s*(\d+)\s*$/);
        const qty = qtyMatch ? Number(qtyMatch[1]) || 1 : 0;
        if (qtyMatch) name = name.slice(0, qtyMatch.index).trim();
        name = name.replace(/\s*[:：]\s*$/, "").trim();
        if (!name || name.length < 2) continue;
        if (REWARD_NON_GEAR.test(name)) continue;
        // 没有数量时只接受能对上图鉴的物品名，避免把叙述句（「获得如此殊荣」）当装备。
        if (!qty && !itemDetailByName(name)) continue;
        if (seen.has(name)) continue;
        seen.add(name);
        out.push({ name, qty: qty || 1 });
      }
    }
    return out;
  }

  let itemNameIndex = null;
  function itemDetailByName(name) {
    if (!itemNameIndex) {
      itemNameIndex = new Map();
      const items = (window.KORONUS_ITEM_DETAILS && window.KORONUS_ITEM_DETAILS.items) || {};
      for (const [uuid, detail] of Object.entries(items)) {
        const zh = detail && detail.name && detail.name.zh;
        const en = detail && detail.name && detail.name.en;
        if (zh && !itemNameIndex.has(zh)) itemNameIndex.set(zh, { uuid, detail });
        if (en && !itemNameIndex.has(en)) itemNameIndex.set(en, { uuid, detail });
      }
    }
    return itemNameIndex.get(name) || null;
  }

  function renderSystemResourceSummary(system) {
    const box = document.getElementById("systemResourceSummary");
    if (!box) return;
    box.replaceChildren();
    const full = fullSystemOf(system);

    // --- upper half: colony resources on this system's star map ---
    // Only the known colony resources count; a cargo crate such as
    // PlasmaBattery_cargo is not a colony resource.
    const colonyCounts = new Map(); // localized name -> count
    const resources = RESOURCE_INDEX().resources || [];
    const guidToName = new Map(resources.filter((r) => r.guid).map((r) => [r.guid, r.name?.[state.language] || r.name?.zh || r.name?.en || ""]));
    const aliasToName = new Map();
    for (const r of resources) {
      const canonical = r.name?.[state.language] || r.name?.zh || r.name?.en || "";
      for (const alias of r.aliases || []) aliasToName.set(String(alias).toLowerCase(), canonical);
      if (r.name?.zh) aliasToName.set(r.name.zh.toLowerCase(), canonical);
      if (r.name?.en) aliasToName.set(r.name.en.toLowerCase(), canonical);
    }
    for (const node of full.nodes || []) {
      for (const res of node.resources || []) {
        const guid = res.blueprintGuid || (res.source || {}).itemGuid || "";
        const rawName = (res.name?.[state.language] || res.name?.zh || res.name?.en || res.internalName || "").toLowerCase();
        const name = guidToName.get(guid) || aliasToName.get(rawName);
        if (!name) continue;
        colonyCounts.set(name, (colonyCounts.get(name) || 0) + (Number(res.count) || 1));
      }
    }

    // --- lower half: equipment inside this system's landing-site caches ---
    const mapIds = new Set(systemResourceMaps(system).map((m) => m.id));
    const uniqueGear = new Map(); // name -> { item, source }
    const cargoCounts = new Map(); // cargoType name -> total cargo %
    const itemsSeen = new Set();
    const collectItem = (item, source) => {
      const uuid = item.uuid || item.id || "";
      const key = `${uuid}|${item.name?.en || item.name?.zh || ""}`;
      if (itemsSeen.has(key)) return;
      itemsSeen.add(key);
      const name = window.KoronusText?.label(`item:${uuid}:name`, state.language, item.name?.[state.language] || item.name?.zh || item.name?.en || "") || item.name?.[state.language] || item.name?.zh || item.name?.en || "";
      const uuidKey = String(uuid).toLowerCase();
      let slotSource = item.equipmentType || null;
      if (!slotSource) {
        // 裸行（只有 uuid + 名字）没有 equipmentType，用蓝图详情补判，否则舰船模块
        // 之类的装备会被算进杂物。
        const detail = (window.KORONUS_ITEM_DETAILS || {}).items?.[uuidKey];
        if (detail && detail.equipmentType) slotSource = detail.equipmentType;
      }
      const isEquipment = item.equipment === true || item.type === "equipment" || Boolean(slotSource);
      // Unique gear: equipment records flagged as unique; everything else is
      // rolled into its cargo type percentage.
      const flags = item.flags || [];
      const rarityMap = window.KORONUS_ITEM_RARITY?.rarity || {};
      const rarity = rarityMap[uuidKey] || "";
      const equipmentType = slotSource || {};
      const slot = String(equipmentType[state.language] || equipmentType.zh || equipmentType.en || "");
      // Consumables stay in the cargo tally even when they have a named effect.
      const consumable = /^(可用|医疗包|手雷|usable|medikit|grenade)$/i.test(slot);
      // "Unique gear" is the named gear, not only the game's literal Unique
      // rarity. Many one-off relics (e.g. 灵能猛袭之手) are Common quality but
      // carry their own effect; filtering by rarity alone hides them.
      const hasOwnEffect = isEquipment && Array.isArray(item.effects) && item.effects.some((effect) =>
        effect && (effect.name || effect.description));
      const unique = isEquipment && !consumable && (
        rarity === "Unique"
        || (rarity && rarity !== "Common")
        || item.unique === true
        || flags.includes("unique")
        || flags.includes("unique_item")
        || hasOwnEffect
      );
      if (unique && name) {
        if (!uniqueGear.has(name)) uniqueGear.set(name, { item, source });
      } else {
        const cargoType = item.cargoType || {};
        let typeName = cargoType[state.language] || cargoType.zh || cargoType.en || "";
        // User-facing wording: native 混沌/混沌造物 -> 异端造物 (merged).
        if (state.language === "zh" && (typeName === "混沌" || typeName === "混沌造物")) typeName = "异端造物";
        if (typeName && Number(item.cargoVolumePercent) > 0) {
          cargoCounts.set(typeName, (cargoCounts.get(typeName) || 0) + Number(item.cargoVolumePercent) * (Number(item.quantity) || 1));
        }
      }
    };
    for (const node of full.nodes || []) {
      for (const item of node.items || []) {
        collectItem(item, { kind: "system", id: system.id, nodeId: node.id });
      }
    }
    const enemyMaps = (window.KORONUS_MAP_ENEMIES && window.KORONUS_MAP_ENEMIES.maps) || {};
    for (const mapId of mapIds) {
      const map = (window.KORONUS_LOCATION_DATA?.maps || []).find((m) => m.id === mapId);
      for (const node of map?.nodes || []) {
        for (const item of node.items || []) {
          collectItem(item, { kind: "map", id: mapId, nodeId: node.id });
        }
      }
      // Enemy Body-slot drops belong to this system too; without this pass the
      // unique/cargo summary only saw containers and missed the hostiles.
      for (const enemy of enemyMaps[mapId] || []) {
        for (const item of enemy.drops || []) {
          collectItem(item, { kind: "map", id: mapId, nodeId: enemy.id });
        }
      }
    }

    // --- investigation rewards: hand-filled in assets/data/investigation-points.js ---
    // Native exports carry the anomaly/event text of a point but never its
    // reward rolls, so those live in a data file keyed by node id. Both fixed
    // rewards and "pick one of these" groups are surfaced here.
    const rewardStore = window.KORONUS_INVESTIGATION_POINTS || {};
    const rewardEntries = []; // { point, text, choice, source }
    const scanRewardNode = (node, source) => {
      // location.js owns the merged view (data file + local hand-filled edits).
      const record = window.KoronusInvestigationRecord
        ? window.KoronusInvestigationRecord(node)
        : (rewardStore[node.id] || (node.systemId ? rewardStore[`${node.systemId}|${node.id}`] : null));
      if (!record) return;
      const point = node.name?.[state.language] || node.name?.zh || node.name?.en || node.id;
      (Array.isArray(record.rewards) ? record.rewards : []).forEach((text) => {
        if (text) rewardEntries.push({ point, text: String(text), choice: false, source });
      });
      (Array.isArray(record.choices) ? record.choices : []).forEach((group) => {
        if (!Array.isArray(group) || !group.length) return;
        // 一个组里可能塞了整段“分支 A → 奖励、分支 B → 奖励”，拆开逐行显示。
        const lines = group.length === 1 ? [group[0]] : group;
        lines.forEach((line) => {
          if (line) rewardEntries.push({ point, text: String(line), choice: true, source });
        });
      });
    };
    for (const node of full.nodes || []) {
      scanRewardNode(node, { kind: "system", id: system.id, nodeId: node.id });
    }
    for (const mapId of mapIds) {
      const map = (window.KORONUS_LOCATION_DATA?.maps || []).find((m) => m.id === mapId);
      for (const node of map?.nodes || []) {
        scanRewardNode(node, { kind: "map", id: mapId, nodeId: node.id });
      }
    }

    // Native PointsForResearchProgress: every entry is one clickable "?" on the
    // system map (story only, no landing). Rewards are per-answer branches, so a
    // group of answers that give different rewards is exactly the "pick one" case.
    const pickText = (value) => {
      if (!value) return "";
      if (typeof value === "string") return value;
      return value[state.language] || value.zh || value.en || "";
    };
    const nativePois = Array.isArray(rewardStore[system.id]) ? rewardStore[system.id] : [];
    nativePois.forEach((poi, index) => {
      const label = pickText(poi.name) || (state.language === "zh" ? `调查点 ${index + 1}` : `Investigation point ${index + 1}`);
      const source = { kind: "system", id: system.id, nodeId: null, pointName: label };
      for (const reward of poi.rewards || []) {
        const text = pickText(reward);
        if (text) rewardEntries.push({ point: label, text, choice: false, source });
      }
      const choices = (poi.choices || []).filter((choice) => choice && (choice.rewards || []).length);
      // 每个分支单独一行，别把四五个选项用斜杠挤成一段。
      choices.forEach((choice) => {
        const rewards = (choice.rewards || []).map(pickText).filter(Boolean).join("、");
        const branch = pickText(choice.text) || (state.language === "zh" ? "选择" : "Option");
        rewardEntries.push({ point: label, text: `${branch} → ${rewards}`, choice: true, source });
      });
    });

    // 调查点给的装备也进“独特装备”：奖励文本里的“获得 X ×N”按名字对回
    // item-details 的真实条目，点开就是原生物品卡，双击定位到该调查点。
    const rewardGearNames = new Set();
    rewardEntries.forEach((entry) => {
      extractRewardEquipment(entry.text).forEach(({ name }) => {
        if (!name) return;
        const found = itemDetailByName(name);
        // 同一样东西在中/英奖励文案里各出现一次，统一用详情表的当前语言名做键。
        const displayName = found
          ? (found.detail.name?.[state.language] || found.detail.name?.zh || found.detail.name?.en || name)
          : name;
        if (uniqueGear.has(displayName) || rewardGearNames.has(displayName)) return;
        rewardGearNames.add(displayName);
        const item = found
          ? Object.assign({ uuid: found.uuid }, found.detail)
          : { name: { zh: name, en: name }, type: "equipment", equipment: true };
        uniqueGear.set(displayName, { item, source: entry.source });
      });
    });

    const hasAnything = colonyCounts.size || uniqueGear.size || cargoCounts.size || rewardEntries.length;
    if (!hasAnything) {
      const empty = document.createElement("div");
      empty.className = "system-resource-empty";
      empty.textContent = ui("noSystemResources");
      box.append(empty);
      return;
    }

    const makeSection = (title, entries) => {
      if (!entries.length) return null;
      const wrap = document.createElement("div");
      wrap.className = "system-resource-section";
      const h = document.createElement("div");
      h.className = "system-resource-title";
      h.textContent = title;
      wrap.append(h);
      const line = document.createElement("div");
      line.className = "system-resource-line";
      line.textContent = entries.map(([name, value]) => `${name} ×${value}`).join(" · ");
      wrap.append(line);
      return wrap;
    };

    const colonyEntries = [...colonyCounts.entries()].sort((a, b) => a[0].localeCompare(b[0], "zh"));
    if (colonyEntries.length) {
      const wrap = document.createElement("div");
      wrap.className = "system-resource-section";
      const h = document.createElement("div");
      h.className = "system-resource-title";
      h.textContent = ui("colonyResourcesTitle");
      wrap.append(h);
      const line = document.createElement("div");
      line.className = "system-resource-line";
      colonyEntries.forEach(([name, value], i) => {
        if (i) line.append(document.createTextNode("、"));
        const a = document.createElement("a");
        a.className = "resource-link";
        a.href = "#";
        a.dataset.resource = name;
        a.textContent = name;
        a.addEventListener("click", (event) => { event.preventDefault(); focusResourceByName(name); });
        line.append(a, document.createTextNode(` ×${value}`));
      });
      wrap.append(line);
      box.append(wrap);
    }

    // Unique gear by name: no counts, each name opens the native item property
    // panel. Separated with the Chinese enumeration comma (顿号).
    if (uniqueGear.size) {
      const equipWrap = document.createElement("div");
      equipWrap.className = "system-resource-section";
      const equipTitle = document.createElement("div");
      equipTitle.className = "system-resource-title";
      equipTitle.textContent = ui("uniqueEquipmentTitle");
      equipWrap.append(equipTitle);
      const line = document.createElement("div");
      line.className = "system-resource-line";
      [...uniqueGear.entries()].sort((a, b) => a[0].localeCompare(b[0], "zh")).forEach(([name, entry], i) => {
        if (i) line.append(document.createTextNode("、"));
        const a = document.createElement("a");
        a.className = "resource-link equipment-link";
        a.href = "#";
        a.textContent = name;
        a.title = name;
        // Single click opens the native item card; double click skips the card
        // and jumps straight to the source. The short delay lets the second
        // click cancel the card before it ever appears.
        let clickTimer = 0;
        const openCard = () => {
          window.KoronusLocation?.openEquipment?.(entry.item, undefined, { locate: entry.source });
        };
        const locate = () => {
          clearTimeout(clickTimer);
          if (!entry.source) {
            openCard();
            return;
          }
          window.KoronusLocation?.closeEquipment?.();
          window.KoronusLocation?.open?.({
            kind: entry.source.kind,
            id: entry.source.id,
            nodeId: entry.source.nodeId,
          });
        };
        a.addEventListener("click", (event) => {
          event.preventDefault();
          if (event.detail > 1) {
            clearTimeout(clickTimer);
            return;
          }
          clearTimeout(clickTimer);
          clickTimer = setTimeout(openCard, 260);
        });
        a.addEventListener("dblclick", (event) => {
          event.preventDefault();
          locate();
        });
        // Same native property tooltip as the merchant inventory and cache rows.
        a.addEventListener("mouseenter", (event) => {
          window.KoronusLocation?.showItemTooltip?.(entry.item, a, event);
        });
        a.addEventListener("mouseleave", () => window.KoronusLocation?.hideItemTooltip?.());
        a.addEventListener("focus", (event) => {
          window.KoronusLocation?.showItemTooltip?.(entry.item, a, event);
        });
        a.addEventListener("blur", () => window.KoronusLocation?.hideItemTooltip?.());
        line.append(a);
      });
      equipWrap.append(line);
      box.append(equipWrap);
    }

    // Cargo statistics: non-unique gear folded into cargo-type percentages.
    if (cargoCounts.size) {
      const cargoWrap = document.createElement("div");
      cargoWrap.className = "system-resource-section";
      const cargoTitle = document.createElement("div");
      cargoTitle.className = "system-resource-title";
      cargoTitle.textContent = ui("cargoResourcesTitle");
      cargoWrap.append(cargoTitle);
      const line = document.createElement("div");
      line.className = "system-resource-line";
      line.textContent = [...cargoCounts.entries()].sort((a, b) => b[1] - a[1]).map(([name, pct]) => `${name} ${pct}%`).join("、");
      cargoWrap.append(line);
      box.append(cargoWrap);
    }

    // 调查点的选项与奖励属于点位本身，不再在星系弹框里汇总显示；
    // 打开具体调查点时才渲染（location.js 的 renderInvestigationRewards）。
  }

  // Per-system freeform note box (localStorage). Directly editable, grows with
  // its content, and accepts pasted images inlined as compressed data URLs.
  const SYSTEM_NOTE_KEY = "koronus:system-notes";
  const SYSTEM_NOTE_EN_KEY = "koronus:system-notes-en-v1";
  const SYSTEM_NOTE_VERSION_KEY = "koronus:system-notes-seed-version";
  let notesSeededFromFile = false;
  function seedNotesFromFile() {
    if (notesSeededFromFile) return;
    notesSeededFromFile = true;
    try {
      // 浏览器被清理后，从项目文件 text-overrides.js 里的 KORONUS_SYSTEM_NOTES 恢复；
      // 已有本地笔记时以本地为准，避免旧存档覆盖当前编辑。
      if (localStorage.getItem(SYSTEM_NOTE_KEY) !== null) return;
      const bundled = window.KORONUS_SYSTEM_NOTES;
      if (bundled && typeof bundled === "object" && Object.keys(bundled).length) {
        localStorage.setItem(SYSTEM_NOTE_KEY, JSON.stringify(bundled));
      }
    } catch { /* storage unavailable */ }
  }
  function notePlainText(value) {
    return String(value || "")
      .replace(/<[^>]*>/g, "")
      .replace(/[。，、；：,.\s]+/g, "");
  }
  // 本地备注永远优先。只有一种例外：本地值明显是发布包备注的前半截
  // （去掉标点和 HTML 后仍是完整值的开头），说明它被旧版本截断过，
  // 这时才用完整值补回。用户真正改写过的内容不会被执行覆盖。
  function mergeSystemNotes(local, bundled) {
    const merged = Object.assign({}, bundled, local);
    Object.keys(local).forEach((key) => {
      const stored = local[key];
      const full = bundled[key];
      if (typeof stored !== "string" || typeof full !== "string" || stored.length >= full.length) return;
      if (notePlainText(full).startsWith(notePlainText(stored))) merged[key] = full;
    });
    return merged;
  }
  // 一次性修复：只处理带「假文本指纹」的备注，其它键（含用户 12-03 之后写的）
  // 一律不动。修之前先把当前整份备注备份到 localStorage，随时可以退回来。
  const SYSTEM_NOTE_FIX_FLAG = "koronus:system-notes-fix-version";
  const SYSTEM_NOTE_FIX_BACKUP = "koronus:system-notes-backup-20261207";
  const SYSTEM_NOTE_FIX_BACKUP2 = "koronus:system-notes-backup-20261207-2";
  function repairSystemNotes(notes, bundled) {
    try {
      const fix = window.KORONUS_SYSTEM_NOTE_FIXES;
      if (!fix || !fix.version) return notes;
      if (localStorage.getItem(SYSTEM_NOTE_FIX_FLAG) === fix.version) return notes;
      if (SYSTEM_NOTE_FIX_BACKUP2 && localStorage.getItem(SYSTEM_NOTE_FIX_BACKUP2) === null) {
        localStorage.setItem(SYSTEM_NOTE_FIX_BACKUP2, JSON.stringify(notes));
      }
      if (SYSTEM_NOTE_FIX_BACKUP && localStorage.getItem(SYSTEM_NOTE_FIX_BACKUP) === null) {
        localStorage.setItem(SYSTEM_NOTE_FIX_BACKUP, JSON.stringify(notes));
      }
      let changed = 0;
      const fingerprint = fix.fingerprint || "";
      const keepFingerprint = new Set(Array.isArray(fix.keepFingerprint) ? fix.keepFingerprint : []);
      if (fingerprint) {
        Object.keys(notes).forEach((key) => {
          if (keepFingerprint.has(key)) return;
          const value = String(notes[key] || "");
          if (!value.includes(fingerprint)) return;
          // 优先用修复表里的原文；表里没有的，退回发布包里同键的干净文本；
          // 两边都没有才清空。
          let good = null;
          if (Object.prototype.hasOwnProperty.call(fix.notes, key)) good = fix.notes[key];
          else if (bundled && typeof bundled[key] === "string" && !bundled[key].includes(fingerprint)) good = bundled[key];
          if (good) notes[key] = good;
          else delete notes[key];
          changed += 1;
        });
      }
      // 表里点名的条目直接覆盖本地旧值（用于作者明确更正过的备注）。
      const force = fix.force || {};
      Object.keys(force).forEach((key) => {
        const target = String(force[key] || "");
        if (!target || notes[key] === target) return;
        notes[key] = target;
        changed += 1;
      });
      // 打包吞掉、后来从旧 profile 里捞回来的更全备注：只在本地值仍是当年的
      // 短版本（或本来就是空）时替换，用户自己改过的内容一律保持原样。
      const restore = fix.restore || {};
      Object.keys(restore).forEach((key) => {
        const item = restore[key] || {};
        const target = String(item.next || "");
        if (!target) return;
        const current = String(notes[key] || "");
        if (current === target) return;
        const before = String(item.prev || "");
        const same = current === before || (!before && !current);
        if (!same) return;
        notes[key] = target;
        changed += 1;
      });
      // 被旧打包修复表误判成模板污染的原文：只有本地值仍是那几种已知错误版本时才恢复，
      // 用户后来自己改写的其它文本保持不动。
      const recover = fix.recover || {};
      Object.keys(recover).forEach((key) => {
        const item = recover[key] || {};
        const target = String(item.next || "");
        const bad = Array.isArray(item.bad) ? item.bad.map((value) => String(value || "")) : [];
        if (!target) return;
        const current = String(notes[key] || "");
        if (current === target || !bad.includes(current)) return;
        notes[key] = target;
        changed += 1;
      });
      try {
        localStorage.setItem(SYSTEM_NOTE_KEY, JSON.stringify(notes));
        localStorage.setItem(SYSTEM_NOTE_FIX_FLAG, fix.version);
      } catch { /* ignore */ }
      if (changed) console.info("[system-notes] 已修复 " + changed + " 条星系备注（模板覆盖 / 打包丢失）");
      return notes;
    } catch {
      return notes;
    }
  }

  function systemNotes() {
    seedNotesFromFile();
    let local = {};
    try { local = JSON.parse(localStorage.getItem(SYSTEM_NOTE_KEY) || "{}") || {}; }
    catch { local = {}; }
    // 备注以本地为准；发布包只补本地没有的键，并修复被截断的旧值。
    // 不能再让发布包整份覆盖同键，否则版本号一换，用户写过的备注就会被旧表吞掉。
    let bundled = {};
    try {
      const raw = window.KORONUS_CUSTOM_TEXTS && window.KORONUS_CUSTOM_TEXTS[SYSTEM_NOTE_KEY];
      if (raw) bundled = JSON.parse(raw) || {};
    } catch { bundled = {}; }
    if (!Object.keys(bundled).length) {
      const fallback = window.KORONUS_SYSTEM_NOTES;
      if (fallback && typeof fallback === "object") bundled = fallback;
    }
    const version = window.KORONUS_SYSTEM_NOTES_VERSION || "";
    let applied = "";
    try { applied = localStorage.getItem(SYSTEM_NOTE_VERSION_KEY) || ""; } catch { /* ignore */ }
    if (version && applied !== version && Object.keys(bundled).length) {
      const merged = repairSystemNotes(mergeSystemNotes(local, bundled), bundled);
      try {
        localStorage.setItem(SYSTEM_NOTE_KEY, JSON.stringify(merged));
        localStorage.setItem(SYSTEM_NOTE_VERSION_KEY, version);
      } catch { /* storage full / disabled: still render merged */ }
      return merged;
    }
    return repairSystemNotes(Object.keys(local).length ? local : bundled, bundled);
  }

  function englishMode() {
    return document.documentElement.lang.toLowerCase().startsWith("en");
  }

  function readEnglishSystemNotes() {
    try {
      const raw = JSON.parse(localStorage.getItem(SYSTEM_NOTE_EN_KEY) || "{}");
      return raw && typeof raw === "object" ? raw : {};
    } catch {
      return {};
    }
  }

  // 中文原文仍是唯一权威；英文覆盖只在语言为 en、且中文没被改动时生效。
  function systemNoteDisplay(key) {
    const zh = systemNotes()[key] || "";
    if (!englishMode() || !String(zh).trim()) return zh;
    const localEn = readEnglishSystemNotes();
    if (typeof localEn[key] === "string" && localEn[key].trim()) return localEn[key];
    const overlay = window.KORONUS_CUSTOM_TEXTS_EN?.systemNotes?.[key];
    if (!overlay || typeof overlay.en !== "string" || !overlay.en.trim()) return zh;
    const normalizedZh = overlay.imageFromZh ? zh.replace(/<img[^>]*>/gi, "[IMAGE]") : zh;
    if (overlay.zh && normalizedZh !== overlay.zh) return zh;
    if (!overlay.imageFromZh) return overlay.en;
    const image = (zh.match(/<img[^>]*>/i) || [""])[0];
    return overlay.en.replace("[IMAGE]", image);
  }

  function saveSystemNote(id, html) {
    // 英文编辑单独存，不污染中文备注，避免中英互相覆盖。
    if (englishMode()) {
      const en = readEnglishSystemNotes();
      if (html && html.trim() && html !== "<br>") en[id] = html;
      else delete en[id];
      try { localStorage.setItem(SYSTEM_NOTE_EN_KEY, JSON.stringify(en)); }
      catch { /* storage full / disabled: keep in-memory edit only */ }
      return;
    }
    const notes = systemNotes();
    if (html && html.trim() && html !== "<br>") notes[id] = html;
    else delete notes[id];
    try { localStorage.setItem(SYSTEM_NOTE_KEY, JSON.stringify(notes)); }
    catch { /* storage full / disabled: keep in-memory edit only */ }
    // 已绑定项目文件时，笔记也随文案一起自动写回 text-overrides.js。
    window.KoronusText?.syncProjectFile?.();
  }
  function autoGrowNote(el, minHeight = 120) {
    el.style.height = "auto";
    el.style.height = Math.max(el.scrollHeight, minHeight) + "px";
  }

  // One editable note box used both by the sector system panel and by cache
  // records inside location maps. Text is stored in the same note table, so it
  // is written back to text-overrides.js by the existing project-file sync.
  function attachNoteBox(box, keyOf, minHeight = 120) {
    const persist = () => {
      const key = typeof keyOf === "function" ? keyOf() : keyOf;
      if (key) saveSystemNote(key, box.innerHTML);
    };
    // 备注框也是编辑：浏览器里没绑定项目文件时，先弹绑定框（和 F2 一样的要求）。
    // exe 窗口里 canWrite 恒为真，不会打扰。
    let gateShown = false;
    box.addEventListener("focus", () => {
      const api = window.KoronusText;
      if (!api || typeof api.canWrite !== "function" || api.canWrite()) return;
      if (gateShown) return;
      gateShown = true;
      api.ensureWritable();
      window.setTimeout(() => { gateShown = false; }, 1500);
    });
    box.addEventListener("input", () => {
      persist();
      autoGrowNote(box, minHeight);
    });
    box.addEventListener("paste", (event) => {
      const items = Array.from(event.clipboardData?.items || []);
      const images = items.filter((item) => item.type.startsWith("image/"));
      if (!images.length) return; // let normal text paste through
      event.preventDefault();
      for (const item of images) {
        const file = item.getAsFile();
        if (!file) continue;
        const reader = new FileReader();
        reader.onload = () => {
          const img = new Image();
          img.onload = () => {
            const maxW = 900, scale = Math.min(1, maxW / img.width);
            const canvas = document.createElement("canvas");
            canvas.width = Math.max(1, Math.round(img.width * scale));
            canvas.height = Math.max(1, Math.round(img.height * scale));
            canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
            const url = canvas.toDataURL("image/jpeg", 0.82);
            document.execCommand("insertImage", false, url);
            persist();
            autoGrowNote(box, minHeight);
          };
          img.src = reader.result;
        };
        reader.readAsDataURL(file);
      }
    });
    autoGrowNote(box, minHeight);
  }

  function mountNoteBox(box, key, minHeight = 120, fallback = "") {
    if (!box) return;
    const saved = systemNoteDisplay(key);
    if (saved) box.innerHTML = saved;
    else if (fallback) box.textContent = fallback;
    else box.innerHTML = "";
    attachNoteBox(box, key, minHeight);
  }

  // Shared with location.js so a cache uses the very same editor/paste pipeline.
  window.KoronusNotes = {
    get: (key) => systemNoteDisplay(key) || "",
    save: (key, html) => saveSystemNote(key, html),
    mount: mountNoteBox,
    grow: (box, minHeight = 120) => autoGrowNote(box, minHeight),
  };

  function initSystemNoteBox() {
    const box = document.getElementById("systemNoteBox");
    if (!box) return;
    attachNoteBox(box, () => state.selectedId, 120);
  }

  function selectSystem(id, options = {}) {
    const system = systemsById.get(id);
    if (!system) return;
    // 详情面板会被搬进地点视图（#locationView）。若上一次退出地点视图时没搬回来，
    // 面板就留在 hidden 的容器里，之后再点星系只会改内容、永远不显示——表现为
    // “怎么点都不弹侧边框”。这里每次选中前先确认面板已回到星图容器。
    const locView = document.getElementById("locationView");
    const inLocation = Boolean(locView && !locView.hidden);
    if (!inLocation) {
      adoptDetailPanel(false);
      if (sidebar.classList.contains("closed")) setSidebar(true);
    }
    state.selectedId = id;
    state.hoveredId = null;
    tooltip.hidden = true;
    detailPanel.hidden = false;
    const colonyBtn = document.getElementById("openColonySelected");
    if (colonyBtn) colonyBtn.hidden = !COLONY_SYSTEM_IDS.has(id);
    document.getElementById("detailName").textContent = systemName(system);
    window.KoronusText?.mark(
      document.getElementById("detailName"),
      system.storyId ? `story:${system.storyId}:name` : `system:${system.id}:name`,
      systemName(system),
    );
    const favorite = document.getElementById("favoriteSelected");
    const isFavorite = Boolean(window.KoronusFavorites?.has(`system:${system.id}`));
    favorite.textContent = ui(isFavorite ? "removeFavorite" : "addFavorite");
    favorite.setAttribute("aria-pressed", String(isFavorite));
    const sourceEl = document.getElementById("detailSource");
    if (sourceEl) sourceEl.textContent = ui("sourceLocal");
    const tags = document.getElementById("detailTags");
    tags.replaceChildren();
    // Content tags sit above the title; add native capability tags as well.
    // 剧情星系不显示 base 标签，名称已与大地图剧情标签一致。
    // DLC3 的三个星系（坚垒之门 / 太阳之泪 / 烈火之冠）native 里 dlc 是 null，
    // 靠白名单归类，这里必须用同一套判定，否则标签会退成「本体内容」。
    const contentDlc = systemDlcId(system);
    // 剧情入口平时不挂内容标签（名字已和大地图剧情标签一致），但 DLC4 的
    // 亡者行军要能看出来属于哪个版本，否则筛选开关一关就找不到线索。
    // systemDlcId() 对本体星系返回的是内部代号 "base"，直接用会把标签打成
    // 英文 "base"；显示层必须换成 ui("baseTag")（本体内容 / Base content）。
    const baseContent = contentDlc === "base";
    if (!system.storyId || contentDlc === "DLC4") {
      addTag(baseContent ? ui("baseTag") : contentDlc, baseContent ? "cyan" : "");
    }
    if (system.hidden) addTag(ui("hiddenTag"));
    const caps = systemCapabilities(system);
    if (caps.landing) addTag(ui("hasLandingTag"), "landing");
    if (caps.investigate) addTag(ui("hasInvestigateTag"), "investigate");
    if (caps.colony) addTag(ui("hasColonyTag"), "colony");
    if (caps.spacebattle) addTag(ui("hasSpaceBattleTag"), "spacebattle");
    if (caps.storytree) addTag(ui("hasStoryTreeTag"), "storytree");
    if (exploredSystems()[id]) addTag(ui("exploredTag"), "explored");

    // 星球 / 异常现象清单：悬浮框和点击弹框共用同一份分类与配色。
    const bodyHost = document.getElementById("systemBodies");
    if (bodyHost) {
      const bodyList = buildSystemBodies(system);
      bodyHost.replaceChildren();
      if (bodyList) bodyHost.append(bodyList);
      bodyHost.hidden = !bodyList;
    }

    // 已探索：按钮一键标记，颜色可选（默认深蓝），并同步到星图配色。
    const exploredButton = document.getElementById("markExploredSelected");
    const exploredColor = document.getElementById("exploredColorSelected");
    if (exploredButton) {
      const record = exploredSystems()[id];
      exploredButton.hidden = false;
      exploredButton.classList.toggle("is-explored", !!record);
      exploredButton.textContent = record ? ui("unmarkExplored") : ui("markExplored");
      if (exploredColor) {
        exploredColor.hidden = !record;
        exploredColor.value = record?.color || "#002FA7";
      }
    }

    // Load this system's editable note instead of read-only record fields.
    const noteBox = document.getElementById("systemNoteBox");
    if (noteBox) {
      noteBox.innerHTML = systemNoteDisplay(id) || "";
      autoGrowNote(noteBox, 120);
    }
    renderSystemResourceSummary(system);
    renderList();
    // 地点视图（尤其是星球内部地图）自己带 mapId，这里只在星域视图同步，
    // 否则打开地图后会被这条 sync(id, null) 把地图上下文冲掉。
    if (!document.body.classList.contains("location-open")) {
      window.KoronusStoryTree?.sync(id, null);
    }
    // Inside a map the hash carries #location=..., which must survive.
    if (!options.keepHash) history.replaceState(null, "", `#system=${encodeURIComponent(id)}`);
  }

  function clearSelection() {
    state.selectedId = null;
    detailPanel.hidden = true;
    const colonyBtn = document.getElementById("openColonySelected");
    if (colonyBtn) colonyBtn.hidden = true;
    const exploredBtn = document.getElementById("markExploredSelected");
    if (exploredBtn) exploredBtn.hidden = true;
    const exploredColor = document.getElementById("exploredColorSelected");
    if (exploredColor) exploredColor.hidden = true;
    window.KoronusStoryTree?.hide();
    if (!document.body.classList.contains("location-open")) {
      history.replaceState(null, "", location.pathname + location.search);
    }
    renderList();
  }

  function setLanguage(mode) {
    // 三种显示模式：zh / en / both（中文为主，名字并列英文）。
    state.bilingual = mode === "both";
    state.language = mode === "en" ? "en" : "zh";
    // 货物缓存按当时的语言计算种类名，切语言必须整体重算，否则角标会空。
    systemCargoSums.clear();
    cargoCategoryRanking = null;
    if (state.language !== "zh") state.cargoFilters.clear();
    document.documentElement.lang = state.language === "zh" ? "zh-CN" : "en";
    const modeKey = state.bilingual ? "both" : state.language;
    try {
      localStorage.setItem(LANGUAGE_MODE_KEY, modeKey);
    } catch (error) { /* 存储不可用时只影响本次会话 */ }
    applyLanguage();
    sidebar.querySelectorAll(".language-button").forEach((item) => {
      const active = item.dataset.language === modeKey;
      item.classList.toggle("active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    document.querySelectorAll("[data-location-language]").forEach((item) => {
      const key = item.dataset.locationLanguage;
      const active = key === "both" ? state.bilingual : !state.bilingual && key === state.language;
      item.classList.toggle("active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    window.dispatchEvent(new CustomEvent("koronus:location-language", {
      detail: { language: state.language, bilingual: state.bilingual },
    }));
    renderList();
    if (state.selectedId) selectSystem(state.selectedId);
    window.KoronusStoryTree?.syncLanguage?.(state.language, state.bilingual);
  }

  function showToast(message) {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(showToast.timeout);
    showToast.timeout = setTimeout(() => {
      toast.hidden = true;
    }, 2200);
  }

  // 首次打开时先选语言；选完写标记，之后只在左上角切换。
  function initLanguageGate() {
    const gate = document.getElementById("languageGate");
    if (!gate) return;
    let seen = false;
    try {
      seen = localStorage.getItem(LANGUAGE_GATE_KEY) === "1";
    } catch (error) { /* 存储不可用时每次都弹，至少不阻塞使用 */ }
    if (seen) return;

    const current = state.bilingual ? "both" : state.language;
    const buttons = Array.from(gate.querySelectorAll("[data-language-prompt]"));
    buttons.forEach((button) => {
      const active = button.dataset.languagePrompt === current;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
      button.addEventListener("click", () => {
        setLanguage(button.dataset.languagePrompt);
        try {
          localStorage.setItem(LANGUAGE_GATE_KEY, "1");
        } catch (error) { /* 存储不可用不影响本次选择 */ }
        gate.hidden = true;
        document.body.classList.remove("language-gate-open");
      });
    });

    gate.hidden = false;
    document.body.classList.add("language-gate-open");
    requestAnimationFrame(() => {
      (buttons.find((button) => button.classList.contains("active")) || buttons[0])?.focus();
    });
  }

  async function copySystemLink() {
    if (!state.selectedId) return;
    const link = `${location.href.split("#")[0]}#system=${encodeURIComponent(state.selectedId)}`;
    try {
      await navigator.clipboard.writeText(link);
      showToast(ui("linkCopied"));
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = link;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.append(textarea);
      textarea.select();
      document.execCommand("copy");
      textarea.remove();
      showToast(ui("linkCopied"));
    }
  }

  const NOTE_BLOCK_TAGS = new Set([
    "ADDRESS", "ARTICLE", "ASIDE", "BLOCKQUOTE", "DD", "DIV", "DL", "DT", "FIGCAPTION",
    "FIGURE", "FOOTER", "H1", "H2", "H3", "H4", "H5", "H6", "HEADER", "LI", "MAIN",
    "NAV", "OL", "P", "PRE", "SECTION", "TABLE", "TR", "UL",
  ]);

  // 把富文本备注压成纯文本。块级元素前后都断行：编辑器常把第一行写成裸文本、
  // 后面再接 <div> 嵌套，只在结尾补换行会漏掉「裸文本 → 第一个块」的边界。
  function blockText(root) {
    let out = "";
    const lineBreak = () => {
      if (out && !out.endsWith("\n")) out += "\n";
    };
    const walk = (node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        out += node.nodeValue;
        return;
      }
      if (node.nodeType !== Node.ELEMENT_NODE) return;
      const tag = node.tagName;
      if (tag === "BR") {
        out += "\n";
        return;
      }
      if (tag === "IMG") {
        lineBreak();
        return;
      }
      const block = NOTE_BLOCK_TAGS.has(tag);
      if (block) lineBreak();
      for (const child of node.childNodes) walk(child);
      if (block) lineBreak();
    };
    walk(root);
    return out
      .replace(/\r/g, "")
      .replace(/[ \t\u00a0]+/g, " ")
      .replace(/ *\n */g, "\n")
      .replace(/\n{2,}/g, "\n")
      .trim();
  }

  function setTooltip(system, clientX, clientY) {
    if (!system) {
      tooltip.hidden = true;
      return;
    }
    const rect = stage.getBoundingClientRect();
    // 第一行星系名，第二行沿用点击弹框里的标签（可降落 / 可调查 / 殖民地）。
    tooltip.replaceChildren();
    const name = document.createElement("span");
    name.className = "map-tooltip-name";
    const story = storyLocations().find((entry) => entry && entry.id === system.id);
    name.textContent = story ? storyName(story) : systemName(system);
    tooltip.append(name);
    const caps = systemCapabilities(system);
    const tags = [];
    if (caps.landing) tags.push([ui("hasLandingTag"), "landing"]);
    if (caps.investigate) tags.push([ui("hasInvestigateTag"), "investigate"]);
    if (caps.colony) tags.push([ui("hasColonyTag"), "colony"]);
    if (caps.spacebattle) tags.push([ui("hasSpaceBattleTag"), "spacebattle"]);
    if (caps.storytree) tags.push([ui("hasStoryTreeTag"), "storytree"]);
    if (tags.length) {
      const row = document.createElement("span");
      row.className = "map-tooltip-tags";
      for (const [text, cls] of tags) {
        const tag = document.createElement("span");
        tag.className = `detail-tag ${cls}`;
        tag.textContent = text;
        row.append(tag);
      }
      tooltip.append(row);
    }
    const bodies = buildSystemBodies(system, "tooltip");
    if (bodies) tooltip.append(bodies);
    // 悬浮框也带上玩家自己写的备注和贴图（和点击弹框一致），但不列装备/资源。
    const noteHtml = systemNoteDisplay(system.id) || "";
    if (noteHtml) {
      const holder = document.createElement("div");
      holder.innerHTML = noteHtml;
      // 备注是按 <div>/<p>/<br> 分段写的，直接取 textContent 会把各段粘成一串。
      // 注意编辑器常写成「裸文本 + 嵌套 div」（如 "第一行<div><div>第二行</div>…"），
      // 只在块级元素「结尾」补换行会漏掉裸文本与后续块之间的边界，前两行就挤成一排。
      // 所以按块级边界在「前后」都补换行，最后再压掉多余空白。
      const text = blockText(holder);
      if (text) {
        const note = document.createElement("div");
        note.className = "map-tooltip-note";
        // 备注按段落拆开：每段一个 p，自动首行缩进两字。
        text.split(/\n/).map((part) => part.trim()).filter(Boolean).forEach((part) => {
          const line = document.createElement("p");
          line.className = "map-tooltip-note-line";
          line.textContent = part;
          note.append(line);
        });
        tooltip.append(note);
      }
      const image = holder.querySelector("img");
      if (image && image.getAttribute("src")) {
        const thumb = document.createElement("img");
        thumb.className = "map-tooltip-image";
        thumb.src = image.getAttribute("src");
        thumb.alt = "";
        tooltip.append(thumb);
      }
    }
    tooltip.hidden = false;
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    tooltip.style.left = `${clamp(x, 8, state.width - tooltip.offsetWidth - 18)}px`;
    tooltip.style.top = `${clamp(y, 8, state.height - tooltip.offsetHeight - 18)}px`;
  }

  function pointerCenter() {
    const pointers = [...state.pointers.values()];
    return {
      x: (pointers[0].x + pointers[1].x) / 2,
      y: (pointers[0].y + pointers[1].y) / 2,
      distance: Math.hypot(pointers[0].x - pointers[1].x, pointers[0].y - pointers[1].y),
    };
  }

  canvas.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    cancelSystemFocus();
    try {
      canvas.setPointerCapture(event.pointerId);
    } catch {
      // Synthetic pointer events do not always have an active pointer to capture.
    }
    state.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    state.dragging = true;
    state.moved = false;
    // 记录按下点：松手时按累计位移判断是点击还是拖动。
    // 以前按每帧增量判 1px，手一抖就把点击吞掉了。
    state.pressX = event.clientX;
    state.pressY = event.clientY;
    canvas.classList.add("dragging");
    tooltip.hidden = true;
    if (state.pointers.size === 2) {
      // 双指改缩放：正常重绘。
      wakeFrame();
      const center = pointerCenter();
      state.pinch = {
        distance: center.distance,
        scale: state.scale,
        imageX: (center.x - state.offsetX) / state.scale,
        imageY: (center.y - state.offsetY) / state.scale,
      };
      state.moved = true;
    }
  });

  canvas.addEventListener("pointermove", (event) => {
    const previous = state.pointers.get(event.pointerId);
    if (previous) {
      state.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (state.pointers.size >= 2 && state.pinch) {
        const center = pointerCenter();
        state.scale = clamp(
          state.pinch.scale * (center.distance / Math.max(1, state.pinch.distance)),
          state.fitScale * 0.72,
          state.fitScale * 8,
        );
        state.offsetX = center.x - state.pinch.imageX * state.scale;
        state.offsetY = center.y - state.pinch.imageY * state.scale;
        state.hasInteracted = true;
        state.moved = true;
        constrainView();
        updateScaleReadout();
      } else {
        const dx = event.clientX - previous.x;
        const dy = event.clientY - previous.y;
        const pressX = Number.isFinite(state.pressX) ? state.pressX : event.clientX;
        const pressY = Number.isFinite(state.pressY) ? state.pressY : event.clientY;
        if (Math.hypot(event.clientX - pressX, event.clientY - pressY) > 5) state.moved = true;
        state.offsetX += dx;
        state.offsetY += dy;
        state.hasInteracted = true;
        constrainView();
      }
      return;
    }
    const rect = canvas.getBoundingClientRect();
    const hoveredStory = hitStory(event.clientX - rect.left, event.clientY - rect.top);
    const hovered = hoveredStory ? null : hitTest(event.clientX - rect.left, event.clientY - rect.top);
    state.hoveredId = hovered?.id || null;
    state.hoveredStoryId = hoveredStory?.id || null;
    canvas.style.cursor = hovered || hoveredStory || window.KoronusAnnotations?.hitMarker("sector", event.clientX - rect.left, event.clientY - rect.top) ? "pointer" : "grab";
    setTooltip(hovered || hoveredStory, event.clientX, event.clientY);
  });

  function endPointer(event, cancelled = false) {
    const wasSingle = state.pointers.size === 1;
    state.pointers.delete(event.pointerId);
    if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
    if (state.pointers.size < 2) state.pinch = null;
    if (!state.pointers.size) {
      state.dragging = false;
      canvas.classList.remove("dragging");
      canvas.style.cursor = "grab";
      wakeFrame();
      if (!cancelled && wasSingle && !state.moved) {
        const rect = canvas.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        const marker = window.KoronusAnnotations?.hitMarker("sector", x, y);
        if (marker) {
          window.KoronusAnnotations.openFor(marker.key, marker.title?.zh || marker.title?.en || "", event.clientX, event.clientY);
        } else if (window.KoronusAnnotations?.isMode("marker")) {
          openSectorMarker(x, y);
        } else {
          const selected = hitTest(x, y);
          if (selected) {
            activateSystem(selected.id);
          } else {
            clearRoute();
            clearSelection();
            const story = hitStory(x, y);
            if (story && STORY_SYSTEM_DEFS[story.id]) {
              // 菱形和星系圆点重叠时，外圈也要按星系单击处理，不能退回直接开地图。
              const pseudo = systemsById.get(story.id);
              if (pseudo) selectSystem(pseudo.id);
            } else if (story && window.KoronusLocation) {
              if (window.KoronusLocation.openStory) window.KoronusLocation.openStory(story.id, state.language);
              else window.KoronusLocation.open({ kind: "story", id: story.id, language: state.language });
            }
          }
        }
      }
    }
  }

  canvas.addEventListener("pointerup", (event) => endPointer(event));
  canvas.addEventListener("pointercancel", (event) => endPointer(event, true));
  canvas.addEventListener("pointerleave", () => {
    if (!state.pointers.size) {
      state.hoveredId = null;
      state.hoveredStoryId = null;
      tooltip.hidden = true;
    }
  });

  canvas.addEventListener("wheel", (event) => {
    event.preventDefault();
    cancelSystemFocus();
    let x = event.offsetX;
    let y = event.offsetY;
    if (!Number.isFinite(x) || !Number.isFinite(y)) {
      const rect = canvas.getBoundingClientRect();
      x = event.clientX - rect.left;
      y = event.clientY - rect.top;
    }
    const point = { x, y };
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? state.height : 1;
    state.wheelDelta += event.deltaY * unit;
    state.wheelPoint = point;
    state.zoomActive = true;
    if (state.zoomTimer) window.clearTimeout(state.zoomTimer);
    state.zoomTimer = window.setTimeout(() => {
      state.zoomTimer = 0;
      state.zoomActive = false;
    }, 160);
    // High-resolution wheels can fire several events per frame. Apply the
    // accumulated delta once, so constrainView + readout update happen once.
    if (state.wheelFrame) return;
    state.wheelFrame = window.requestAnimationFrame(() => {
      state.wheelFrame = 0;
      const delta = state.wheelDelta;
      state.wheelDelta = 0;
      if (!delta || !state.wheelPoint) return;
      const factor = clamp(Math.exp(-delta * 0.0012), 0.5, 2);
      zoomAt(factor, state.wheelPoint.x, state.wheelPoint.y);
    });
  }, { passive: false });

  canvas.addEventListener("dblclick", (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    let system = hitTest(x, y);
    if (!system) {
      const story = hitStory(x, y);
      if (story && STORY_SYSTEM_DEFS[story.id]) system = systemsById.get(story.id);
    }
    if (!system || window.KoronusAnnotations?.isMode("marker")) return;
    selectSystem(system.id);
    if (window.KoronusLocation) {
      // 独立入口（虚空之影）没有星系内视图，双击直接进它自己的首页地图。
      const story = system.storyId
        ? (window.KORONUS_LOCATION_DATA?.storyLocations || []).find((entry) => entry && entry.id === system.storyId)
        : null;
      if (story && story.directMap && window.KoronusLocation.openStory) {
        window.KoronusLocation.openStory(system.storyId, state.language);
        return;
      }
      const detail = { kind: "system", id: system.id, language: state.language };
      if (system.id === "furibundus") {
        detail.chapterAnchor = { clientX: event.clientX, clientY: event.clientY };
      }
      window.KoronusLocation.open(detail);
    } else {
      showToast(ui("mapMissing"));
    }
  });

  /* --------------------------------------- 星系右键菜单：剧情分支树入口 */
  // 星图上右键一个星系 → 给这个星系挂 / 开 / 摘剧情分支树。
  // 有浮层开着时仍然维持原来的「右键关一层」，所以这里先判断有没有浮层。
  const mapMenu = document.createElement("div");
  mapMenu.className = "map-ctx";
  mapMenu.hidden = true;
  mapMenu.setAttribute("role", "menu");
  mapMenu.setAttribute("data-no-text-edit", "");
  document.body.appendChild(mapMenu);

  let mapMenuSystemId = null;

  function hideMapMenu() {
    if (mapMenu.hidden) return;
    mapMenu.hidden = true;
    mapMenu.replaceChildren();
    mapMenuSystemId = null;
  }

  function mapMenuItem(label, onPick, opts = {}) {
    const item = document.createElement("button");
    item.type = "button";
    item.className = "map-ctx-item" + (opts.danger ? " danger" : "");
    item.setAttribute("role", "menuitem");
    item.textContent = label;
    item.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      hideMapMenu();
      onPick();
    });
    return item;
  }

  function showMapMenu(system, x, y) {
    mapMenuSystemId = system.id;
    const zh = state.language === "zh";
    const api = window.KoronusStoryTree;
    const name = systemName(system);
    const custom = Boolean(api?.hasCustom?.(system.id));
    const existing = Boolean(api?.available?.(system.id));
    const title = document.createElement("div");
    title.className = "map-ctx-title";
    title.textContent = name;
    const frag = document.createDocumentFragment();
    frag.appendChild(title);
    if (existing) {
      frag.appendChild(mapMenuItem(zh ? "打开剧情分支树" : "Open story branches", () => api.openForSystem(system.id)));
      if (custom) {
        frag.appendChild(mapMenuItem(zh ? "移除剧情分支树入口" : "Remove story branches", () => {
          api.removeForSystem(system.id);
          showToast(zh ? "已移除该星系的剧情分支树入口" : "Story branches removed");
        }, { danger: true }));
      }
    }
    frag.appendChild(mapMenuItem(zh ? "导入分支树 JSON…" : "Import branches JSON…", () => {
      if (api?.importForSystem) api.importForSystem(system.id);
      else showToast(zh ? "剧情树脚本未加载" : "Story tree script not loaded");
    }));
    mapMenu.replaceChildren(frag);
    mapMenu.hidden = false;
    const box = mapMenu.getBoundingClientRect();
    mapMenu.style.left = Math.max(8, Math.min(x, window.innerWidth - box.width - 8)) + "px";
    mapMenu.style.top = Math.max(8, Math.min(y, window.innerHeight - box.height - 8)) + "px";
  }

  // 详情面板是侧栏、不挡星图，所以不算：「右键星系」优先弹菜单，
  // 只有真正盖住画面的浮层才让位给「右键关一层」。
  function openLayerVisible() {
    return ["colonyView", "equipmentModal", "merchantModal", "locationView",
      "resourcePanel", "routePanel", "mapChoice"].some((id) => {
      const el = document.getElementById(id);
      return el && !el.hidden && getComputedStyle(el).display !== "none";
    });
  }

  canvas.addEventListener("contextmenu", (event) => {
    if (window.KoronusText?.isEnabled?.() || window.KoronusAnnotations?.isMode?.("annotating")) return;
    if (openLayerVisible()) { hideMapMenu(); return; }   // 这一下右键留给「关面板」
    const rect = canvas.getBoundingClientRect();
    const system = hitTest(event.clientX - rect.left, event.clientY - rect.top);
    if (!system || window.KoronusAnnotations?.isMode?.("marker")) { hideMapMenu(); return; }
    event.preventDefault();
    event.stopPropagation();
    showMapMenu(system, event.clientX, event.clientY);
  });

  window.addEventListener("pointerdown", (event) => {
    if (!mapMenu.hidden && !mapMenu.contains(event.target)) hideMapMenu();
  }, true);
  window.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || mapMenu.hidden) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    hideMapMenu();
  });
  window.addEventListener("resize", hideMapMenu);
  canvas.addEventListener("wheel", hideMapMenu, { passive: true });

  // 外部 / 调试入口：按星系 id 定位弹出菜单
  window.KoronusMapMenu = {
    show(systemId, x, y) {
      const system = systemsById.get(systemId);
      if (!system) return false;
      const pt = this.point(systemId);
      if (!pt) return false;
      showMapMenu(system, x ?? pt.x, y ?? pt.y);
      return true;
    },
    hide: hideMapMenu,
    point(systemId) {
      const system = systemsById.get(systemId);
      if (!system) return null;
      const rect = canvas.getBoundingClientRect();
      const pt = screenPoint(system);
      return { x: rect.left + pt.x, y: rect.top + pt.y };
    },
  };

  // 进入星系内时，右侧的星系详情面板要跟着一起进去；它原本属于星域视图，
  // 所以这里在 #mapStage 与 #locationView 之间搬移同一个节点。
  function adoptDetailPanel(inside) {
    const target = document.getElementById(inside ? "locationView" : "mapStage");
    if (target && detailPanel.parentElement !== target) target.append(detailPanel);
    detailPanel.classList.toggle("inside-location", Boolean(inside));
    if (!inside) document.body.classList.remove("location-detail-open");
  }

  window.addEventListener("koronus:location-shown", (event) => {
    const info = (event && event.detail) || {};
    adoptDetailPanel(true);
    const systemId = info.systemId || (info.kind === "system" ? info.id : null);
    if (systemId && systemsById.has(systemId)) {
      selectSystem(systemId, { keepHash: true });
    } else {
      detailPanel.hidden = true;
    }
    // 详情面板显示后可用区域变窄，等布局落定再让地图重新适配，
    // 避免进入星系/地图的一瞬间地图按整幅画布居中而向右跳一下。
    if (window.KoronusLocation?.refit) {
      window.requestAnimationFrame(() => window.KoronusLocation.refit());
    }
  });

  window.addEventListener("koronus:location-closed", () => {
    adoptDetailPanel(false);
    history.replaceState(null, "", location.pathname + location.search);
    resizeCanvas();
    fitView();
    // 回到星域视图：若仍有选中的星系，按钮应跟着星系走。
    if (state.selectedId) window.KoronusStoryTree?.sync(state.selectedId, null);
    else window.KoronusStoryTree?.hide();
  });

  searchInput.addEventListener("input", () => {
    state.query = searchInput.value;
    renderList();
  });

  document.querySelectorAll("[data-language]").forEach((button) => {
    button.addEventListener("click", () => setLanguage(button.dataset.language));
  });

  // 右下角"筛选"键：点开向左弹出的 DLC / 收藏浮层，点外面或 Esc 收起。
  const filterToggle = document.getElementById("filterToggle");
  const filterPopover = document.getElementById("filterPopover");
  function setFilterPopover(open) {
    if (!filterToggle || !filterPopover) return;
    filterPopover.hidden = !open;
    filterToggle.classList.toggle("active", open);
    filterToggle.setAttribute("aria-expanded", String(open));
  }
  filterToggle?.addEventListener("click", (event) => {
    event.stopPropagation();
    setFilterPopover(filterPopover.hidden);
  });
  filterPopover?.addEventListener("click", (event) => event.stopPropagation());
  document.addEventListener("click", () => {
    if (!filterPopover?.hidden) setFilterPopover(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !filterPopover?.hidden) {
      event.preventDefault();
      event.stopPropagation();
      setFilterPopover(false);
    }
  });

  document.querySelectorAll("[data-location-language]").forEach((button) => {
    button.addEventListener("click", () => setLanguage(button.dataset.locationLanguage));
  });

  document.querySelectorAll("[data-dlc]").forEach((button) => {
    button.addEventListener("click", () => {
      const dlc = button.dataset.dlc;
      if (state.dlcs.has(dlc)) state.dlcs.delete(dlc);
      else state.dlcs.add(dlc);
      button.classList.toggle("active", state.dlcs.has(dlc));
      button.setAttribute("aria-pressed", String(state.dlcs.has(dlc)));
      if (state.selectedId && !isSystemVisible(systemsById.get(state.selectedId))) clearSelection();
      renderList();
    });
  });
  document.querySelectorAll("[data-capability]").forEach((button) => {
    button.addEventListener("click", () => {
      const capability = button.dataset.capability;
      if (state.capabilityFilters.has(capability)) state.capabilityFilters.delete(capability);
      else state.capabilityFilters.add(capability);
      const active = state.capabilityFilters.has(capability);
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
      if (state.selectedId && !isSystemVisible(systemsById.get(state.selectedId))) clearSelection();
      renderList();
    });
  });

  document.getElementById("exploredFilter").addEventListener("click", (event) => {
    state.showExplored = !state.showExplored;
    event.currentTarget.classList.toggle("active", state.showExplored);
    event.currentTarget.setAttribute("aria-pressed", String(state.showExplored));
    if (state.selectedId && !isSystemVisible(systemsById.get(state.selectedId))) clearSelection();
    renderList();
  });

  document.getElementById("favoritesFilter").addEventListener("click", (event) => {
    state.favoritesOnly = !state.favoritesOnly;
    event.currentTarget.classList.toggle("active", state.favoritesOnly);
    event.currentTarget.setAttribute("aria-pressed", String(state.favoritesOnly));
    renderList();
  });

  /* ------------------------- 全部自定义文本 · 一键导出 / 导入 -------------------------
     换浏览器、换电脑（或以后 exe 版换了 origin）时，把改过的名称、各处备注、
     批注和剧情树正文一起搬走。收藏和「已探索」不算文本，不在打包范围里。
     值是各模块自己的 localStorage 原始字符串，原样存取，避免二次解释。 */
  const TEXT_BUNDLE_ITEMS = [
    ["koronus-text-overrides-v1", "名称修改 / 文本覆盖"],
    ["koronus-text-removed-v1", "隐藏的默认文本"],
    ["koronus:system-notes", "星系备注"],
    ["koronus:map-title-notes", "地图名备注"],
    ["koronus:node-notes", "点位备注"],
    ["koronus:point-rewards", "调查点奖励覆盖"],
    ["koronus-annotations-v1", "地图批注"],
    ["koronus-annotation-edits-v1", "批注箭头 / 隐藏"],
    ["rt-quest-notes-v1", "任务日志备注"],
    ["rt-achievement-notes", "成就进度备注"],
    ["koronus-story-tree-edit-v1", "剧情树编辑与正文"],
    ["koronus-story-tree-custom-v1", "自建 / 导入的分支树"],
  ];

  // 估算一条存储里有多少条内容，只用于提示"导出了几类、各多少条"
  function textBundleCount(raw) {
    try {
      const value = JSON.parse(raw);
      if (Array.isArray(value)) return value.length;
      if (value && typeof value === "object") return Object.keys(value).length;
    } catch { /* 不是 JSON 就按 1 条算 */ }
    return 1;
  }

  function exportAllTexts() {
    const data = {};
    let kinds = 0;
    TEXT_BUNDLE_ITEMS.forEach(([key]) => {
      const raw = localStorage.getItem(key);
      if (raw === null || raw === "" || raw === "{}" || raw === "[]") return;
      data[key] = raw;
      kinds += 1;
    });
    if (!kinds) {
      showToast(ui("exportTextsEmpty"));
      return;
    }
    const payload = {
      format: "koronus-custom-texts",
      version: 1,
      exportedAt: new Date().toISOString(),
      origin: location.origin,
      items: TEXT_BUNDLE_ITEMS.map(([key, label]) => ({ key, label })),
      data,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `koronus-custom-texts-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
    showToast(ui("exportTextsDone", { count: kinds }));
  }

  function importAllTexts(file) {
    const reader = new FileReader();
    reader.onload = () => {
      let payload;
      try {
        payload = JSON.parse(String(reader.result || ""));
      } catch {
        showToast(ui("importTextsBad"));
        return;
      }
      applyTextPayload(payload);
    };
    reader.onerror = () => showToast(ui("importTextsBad"));
    reader.readAsText(file);
  }

  // 校验 + 覆盖 + 提示；返回是否真的写入了
  function applyTextPayload(payload) {
    if (!payload || payload.format !== "koronus-custom-texts"
        || !payload.data || typeof payload.data !== "object") {
      showToast(ui("importTextsBad"));
      return false;
    }
    const known = new Map(TEXT_BUNDLE_ITEMS);
    const entries = Object.entries(payload.data)
      .filter(([key, raw]) => known.has(key) && typeof raw === "string" && raw);
    if (!entries.length) {
      showToast(ui("importTextsEmpty"));
      return false;
    }
    const list = entries.map(([key]) => known.get(key)).join("\n· ");
    if (!window.confirm(ui("importTextsConfirm", { list }))) return false;
    entries.forEach(([key, raw]) => {
      try { localStorage.setItem(key, raw); }
      catch { /* 配额满了就跳过这一类 */ }
    });
    showToast(ui("importTextsDone", { count: entries.length }));
    // 各模块启动时把这些读进内存了，重载一次最干净
    setTimeout(() => location.reload(), 900);
    return true;
  }

  // 给外部 / 调试用的入口（也方便以后 exe 壳直接调用）
  window.KoronusTextBundle = {
    export: exportAllTexts,
    importPayload: applyTextPayload,
    items: () => TEXT_BUNDLE_ITEMS.slice(),
  };

  document.getElementById("textExportAll")?.addEventListener("click", exportAllTexts);
  document.getElementById("textImportAll")?.addEventListener("click", () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json,application/json";
    input.addEventListener("change", () => {
      const file = input.files && input.files[0];
      if (file) importAllTexts(file);
    });
    input.click();
  });

  document.getElementById("openColonySelected")?.addEventListener("click", () => {
    if (!state.selectedId || !COLONY_SYSTEM_IDS.has(state.selectedId)) return;
    clearRoute();
    window.KoronusColony?.open(state.selectedId, state.language);
  });

  document.getElementById("markExploredSelected")?.addEventListener("click", () => {
    if (!state.selectedId) return;
    const record = exploredSystems()[state.selectedId];
    saveExploredSystem(state.selectedId, record ? null : { color: "#002FA7", textColor: "#7d9bff" });
    renderList();
    if (!isSystemVisible(systemsById.get(state.selectedId))) clearSelection();
    else selectSystem(state.selectedId);
  });

  document.getElementById("exploredColorSelected")?.addEventListener("change", (event) => {
    if (!state.selectedId) return;
    const record = exploredSystems()[state.selectedId] || {};
    record.color = event.target.value;
    record.textColor = lightenHex(event.target.value);
    saveExploredSystem(state.selectedId, record);
    renderList();
    if (!isSystemVisible(systemsById.get(state.selectedId))) clearSelection();
    else selectSystem(state.selectedId);
  });

  document.getElementById("favoriteSelected").addEventListener("click", () => {
    if (!state.selectedId) return;
    window.KoronusFavorites?.toggle(`system:${state.selectedId}`);
    selectSystem(state.selectedId);
  });

  window.addEventListener("koronus:favorites-changed", renderList);
  window.addEventListener("koronus:text-changed", () => {
    renderList();
    renderRoutePanel();
    if (state.resourcePanelOpen) renderResourcePanel();
    if (state.selectedId) selectSystem(state.selectedId);
  });

  routesToggle.addEventListener("click", () => {
    state.showRoutes = !state.showRoutes;
    routesToggle.classList.toggle("active", state.showRoutes);
    routesToggle.setAttribute("aria-pressed", String(state.showRoutes));
  });

  labelsToggle.addEventListener("click", () => {
    state.showLabels = !state.showLabels;
    labelsToggle.classList.toggle("active", state.showLabels);
    labelsToggle.setAttribute("aria-pressed", String(state.showLabels));
  });

  document.getElementById("markerToggle").addEventListener("click", () => toggleResourcePanel());
  document.getElementById("resourceMarkerToggle")?.addEventListener("change", (event) => setMarkerMode(event.target.checked));
  document.addEventListener("click", (event) => {
    if (!state.resourcePanelOpen) return;
    const panel = document.getElementById("resourceViewPopover");
    const button = document.getElementById("markerToggle");
    if (panel && !panel.contains(event.target) && button && !button.contains(event.target)) toggleResourcePanel(false);
  });
  document.querySelectorAll("[data-annotation-action]").forEach((button) => {
    button.addEventListener("click", () => {
      if (button.dataset.annotationAction === "export") {
        window.KoronusAnnotations?.exportFile();
        return;
      }
      const input = document.createElement("input");
      input.type = "file";
      input.accept = "application/json,.json";
      input.addEventListener("change", () => {
        const file = input.files?.[0];
        if (file) window.KoronusAnnotations?.importFile(file);
      });
      input.click();
    });
  });
  window.addEventListener("koronus:annotation-mode", () => applyLanguage());
  window.addEventListener("koronus:annotations-changed", () => {
    document.querySelectorAll("#locationMarkerToggle").forEach((button) => {
      const active = window.KoronusAnnotations?.isMode("marker");
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    const markerBox = document.getElementById("resourceMarkerToggle");
    if (markerBox) markerBox.checked = Boolean(window.KoronusAnnotations?.isMode("marker"));
  });
  document.getElementById("routeClose")?.addEventListener("click", () => clearRoute());
  document.getElementById("routeClear")?.addEventListener("click", () => clearRoute());

  document.getElementById("zoomIn").addEventListener("click", () => zoomCenter(1.28));
  document.getElementById("zoomOut").addEventListener("click", () => zoomCenter(1 / 1.28));
  document.getElementById("fitButton").addEventListener("click", fitView);
  document.getElementById("closeDetail").addEventListener("click", clearSelection);

  document.getElementById("panelToggle").addEventListener("click", () => setSidebar(sidebar.classList.contains("closed")));
  document.getElementById("sidebarReopen").addEventListener("click", () => setSidebar(true));

  document.getElementById("fullscreenButton").addEventListener("click", async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      showToast(ui("fullscreenDenied"));
    }
  });

  window.addEventListener("keydown", (event) => {
    // 浮层（殖民地/剧情线/训练器/设置等）已经处理过这次 Escape 时，全局快捷键不再二次响应，
    // 否则关浮层会顺手把右侧详情侧栏也收起。
    if (event.defaultPrevented) return;
    // 原地改名（contenteditable）时，Esc / 方向键 / 0 / / 都归输入框自己，
    // 不能让全局快捷键退出编辑或挪动星图，否则文字和光标会被顶掉。
    if (event.target instanceof HTMLElement && event.target.isContentEditable) return;
    if (event.key === "Escape") {
      const annotationPopover = document.getElementById("koronusAnnotationPopover");
      const textPopover = document.getElementById("textEditorPopover");
      if (annotationPopover && !annotationPopover.hidden) {
        event.preventDefault();
        event.stopImmediatePropagation();
        window.KoronusAnnotations?.close();
        return;
      }
      if (textPopover && !textPopover.hidden) {
        event.preventDefault();
        event.stopImmediatePropagation();
        window.KoronusText?.close();
        return;
      }
      if (state.resourcePanelOpen) {
        event.preventDefault();
        toggleResourcePanel(false);
        return;
      }
      if (window.KoronusText?.isEnabled()) {
        event.preventDefault();
        event.stopImmediatePropagation();
        window.KoronusText.setEnabled(false);
        return;
      }
    }
    const target = event.target;
    if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
      if (event.key === "Escape") target.blur();
      return;
    }
    // 原地改名 / 改文本时，方向键、0、/ 这些星图快捷键不能抢走输入焦点，
    // 否则编辑框会被顶掉、光标位置丢失。
    if (target instanceof HTMLElement && target.isContentEditable) return;
    if (event.key === "/") {
      event.preventDefault();
      searchInput.focus();
    } else if (event.key === "Escape") {
      if (window.KoronusAnnotations?.isMode("marker")) setMarkerMode(false);
      else if (state.routeMode) setRouteMode(false);
      else if (!detailPanel.hidden) clearSelection();
    } else if (event.key === "0") {
      fitView();
    } else if (event.key === "+" || event.key === "=") {
      zoomCenter(1.28);
    } else if (event.key === "-") {
      zoomCenter(1 / 1.28);
    } else if (event.key.startsWith("Arrow")) {
      event.preventDefault();
      const step = 70;
      if (event.key === "ArrowLeft") state.offsetX += step;
      if (event.key === "ArrowRight") state.offsetX -= step;
      if (event.key === "ArrowUp") state.offsetY += step;
      if (event.key === "ArrowDown") state.offsetY -= step;
      state.hasInteracted = true;
      constrainView();
    }
  });

  // ---------- resource focus (jumped from quest journal via ?focusResource=) ----------
  function resName(r) { const n = r.name || {}; return n[state.language] || n.zh || n.en || ""; }
  function closeResourcePanel() {
    document.getElementById("resourcePanel").hidden = true;
    state.focusResource = null;
    state.focusSystemIds.clear();
  }
  function focusResourceByName(name) {
    const idx = window.RESOURCE_INDEX;
    const panel = document.getElementById("resourcePanel");
    if (!idx || !Array.isArray(idx.resources) || !panel) return false;
    const res = idx.resources.find((r) =>
      r.name?.zh === name || r.name?.en === name || (r.aliases || []).includes(name));
    if (!res) return false;
    state.focusResource = name;
    state.focusSystemIds = new Set((res.systems || []).filter((id) => systemsById.has(id)));
    document.getElementById("resourcePanelTitle").textContent = resName(res);
    const sysList = document.getElementById("resourceSystems");
    sysList.innerHTML = "";
    const sysNames = [...state.focusSystemIds].map((id) => {
      const s = systemsById.get(id);
      return { id, name: s ? systemName(s) : id };
    }).sort((a, b) => String(a.name).localeCompare(String(b.name), "zh"));
    document.getElementById("resourceSystemCount").textContent = String(sysNames.length);
    if (!sysNames.length) sysList.innerHTML = `<div class="resource-empty">（无匹配星系）</div>`;
    sysNames.forEach(({ id, name }) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "resource-system-item";
      b.textContent = name;
      b.addEventListener("click", () => { selectSystem(id); focusSystem(id); });
      sysList.appendChild(b);
    });
    const projList = document.getElementById("resourceProjects");
    projList.innerHTML = "";
    const projs = res.projects || [];
    document.getElementById("resourceProjectCount").textContent = String(projs.length);
    if (!projs.length) projList.innerHTML = `<div class="resource-empty">（无相关殖民地项目）</div>`;
    // Map a colony's native name back to its system id so project rows can
    // open the colony interface directly.
    const colonySystemById = new Map();
    ((window.COLONY_DATA && window.COLONY_DATA.colonies) || []).forEach((c) => {
      const n = c.name || c.title || {};
      [n.zh, n.en].forEach((v) => { if (v) colonySystemById.set(v, c.systemId); });
    });
    projs.forEach((p) => {
      const div = document.createElement("div");
      div.className = "resource-project-item";
      const colony = p.colony?.[state.language] || p.colony?.zh || p.colony?.en || "";
      const pt = p.project?.[state.language] || p.project?.zh || p.project?.en || "";
      div.innerHTML = `<div class="rp-colony"></div><div class="rp-project"></div><div class="rp-detail"></div>`;
      div.querySelector(".rp-colony").textContent = colony;
      div.querySelector(".rp-project").textContent = pt;
      div.querySelector(".rp-detail").textContent = p.detail || "";
      const systemId = colonySystemById.get(colony) || colonySystemById.get(p.colony?.zh) || colonySystemById.get(p.colony?.en);
      if (systemId && window.KoronusColony) {
        div.classList.add("is-clickable");
        div.title = `${colony} · ${pt}`;
        div.addEventListener("click", () => window.KoronusColony.open(systemId, state.language));
      }
      projList.appendChild(div);
    });
    panel.hidden = false;
    // fit/zoom to highlight the systems containing this resource
    if (state.focusSystemIds.size) {
      const pts = [...state.focusSystemIds].map((id) => systemsById.get(id)).filter(Boolean);
      const xs = pts.map((s) => s.x), ys = pts.map((s) => s.y);
      const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
      const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
      state.offsetX = state.width / 2 - cx * state.scale;
      state.offsetY = state.height / 2 - cy * state.scale;
      state.hasInteracted = true;
      constrainView();
    }
    return true;
  }
  // Public API so other panels (colony interface) can focus a resource on the map.
  window.KoronusMap = window.KoronusMap || {};
  window.KoronusMap.focusResource = (name) => focusResourceByName(name);
  // 从地点视图的攻略卡跳回星图：先由调用方关闭地点视图，这里只负责
  // 在星图内平滑移动到目标星系并选中它（不进入星系内部）。
  window.KoronusMap.focusSystem = (id, options = {}) => {
    const systemId = String(id || "");
    if (!systemsById.has(systemId)) return false;
    selectSystem(systemId, { keepHash: true });
    const duration = options && options.duration !== undefined ? Number(options.duration) : 620;
    return animateSystemFocus(systemId, duration);
  };
  // 货类显示名（含虚空四类的合并名），海战弹框沿用同一套叫法。
  window.KoronusMap.cargoTypeLabel = cargoTypeLabel;
  // 只给货类名时的同一套映射，地点弹框的物品标签用它。
  window.KoronusMap.cargoName = (name) => {
    if (!name) return name;
    const voidName = VOID_LOOT[name];
    if (voidName) return state.language === "en" ? voidName.en : voidName.zh;
    if (state.language === "zh" && CARGO_MERGE[name]) return CARGO_MERGE[name];
    return name;
  };

  // ---------- equipment catalog deep link (?item=<uuid>) ----------
  function catalogEntryByUuid(uuid) {
    const catalog = window.KORONUS_EQUIPMENT_CATALOG;
    if (!catalog || !uuid) return null;
    const target = String(uuid).toLowerCase();
    for (const top of catalog.categories || []) {
      for (const sub of top.subcategories || []) {
        const hit = (sub.items || []).find((it) => String(it.uuid).toLowerCase() === target);
        if (hit) return hit;
      }
    }
    return null;
  }
  function openCatalogItem(uuid) {
    const entry = catalogEntryByUuid(uuid);
    if (entry && window.KoronusLocation) window.KoronusLocation.openEquipment(entry);
  }
  window.KoronusMap.openCatalogItem = openCatalogItem;
  // Read-only view introspection (useful for debugging pan/zoom).
  window.KoronusMap.getView = () => ({ offsetX: state.offsetX, offsetY: state.offsetY, scale: state.scale, fitScale: state.fitScale, width: state.width, height: state.height });

  // ---------- 装备批量检索（batch-search.js）的页面桥 ----------
  function batchTraitItem(record) {
    const name = record.name && typeof record.name === "object"
      ? record.name
      : { zh: String(record.name || ""), en: String(record.name || "") };
    const id = record.id || name.zh || name.en || "trait";
    return {
      uuid: `trait:${id}`,
      kind: "trait",
      name,
      equipmentType: { zh: "特性", en: "Trait" },
      description: record.description || null,
      traitEffects: Array.isArray(record.effects) ? record.effects : [],
      traitSource: record.source || null,
    };
  }
  function resolveBatchTrait(token) {
    const wanted = String(token || "").trim();
    if (!wanted) return null;
    const wantedKey = normalizedSearch(wanted);
    const traitStore = (window.KORONUS_TRAITS || {}).traits || {};
    for (const key of Object.keys(traitStore)) {
      const trait = traitStore[key];
      if (!trait) continue;
      const names = [key, trait.id, trait.name && trait.name.zh, trait.name && trait.name.en].filter(Boolean);
      if (names.some((value) => value === wanted || normalizedSearch(value) === wantedKey)) {
        return { id: trait.id || key, name: trait.name, description: trait.description, effects: trait.effects || [], source: trait.source || null };
      }
    }
    const rewardDetails = (window.COLONY_REWARD_DETAILS || {}).rewards || {};
    for (const name of Object.keys(rewardDetails)) {
      for (const entry of rewardDetails[name] || []) {
        if (!entry || !/Feature|Buff|Trait/.test(String(entry.type || ""))) continue;
        const names = [name, entry.id, entry.name && entry.name.zh, entry.name && entry.name.en].filter(Boolean);
        if (names.some((value) => value === wanted || normalizedSearch(value) === wantedKey)) {
          return { id: entry.id || name, name: entry.name || { zh: name, en: name }, description: entry.description, effects: [], source: null };
        }
      }
    }
    const rewardIndex = (window.COLONY_DEVELOPMENT_EVENTS || {}).rewardIndex || {};
    for (const label of Object.keys(rewardIndex)) {
      const entry = rewardIndex[label];
      if (!entry || !/trait|feature/i.test(String(entry.kind || ""))) continue;
      if (entry.id === wanted || normalizedSearch(label) === wantedKey) {
        return { id: entry.id, name: entry.name || { zh: label, en: label }, description: entry.description, effects: [], source: null };
      }
    }
    return null;
  }
  function openBatchTrait(trait) {
    if (!window.KoronusLocation?.openEquipment) return false;
    const record = typeof trait === "string" ? resolveBatchTrait(trait) : trait;
    if (!record) return false;
    return window.KoronusLocation.openEquipment(batchTraitItem(record)) === true;
  }
  function openBatchItem(uuid) {
    const wanted = String(uuid || "").trim();
    if (!wanted || !window.KoronusLocation?.openEquipment) return false;
    const detail = ((window.KORONUS_ITEM_DETAILS || {}).items || {})[wanted];
    const entry = catalogEntryByUuid(wanted);
    const item = detail ? Object.assign({ uuid: wanted }, detail) : entry;
    if (!item) return false;
    return window.KoronusLocation.openEquipment(item) === true;
  }
  window.KoronusMap.openBatchItem = openBatchItem;
  window.KoronusMap.openBatchTrait = openBatchTrait;
  window.KoronusBatchSearchHost = {
    language: () => (state.language === "en" ? "en" : "zh"),
    sidebarEntries: () => buildSearchIndex()
      .filter((result) => result.type === "item" || result.type === "trait")
      .map((result) => {
        const altNames = [];
        if (Array.isArray(result.searchText)) altNames.push(...result.searchText);
        const renamed = window.KoronusText?.searchValues?.(result.key, result.title);
        if (Array.isArray(renamed)) altNames.push(...renamed);
        const target = result.target || {};
        return {
          kind: result.type,
          title: result.title || {},
          context: result.context || {},
          altNames,
          dlc: result.dlc || null,
          uuid: target.itemId || target.item?.uuid || target.item?.id || "",
          result,
        };
      }),
    openSidebarResult: (result) => openSearchResult(result),
    openItem: (uuid) => openBatchItem(uuid),
    openColonyRef: (ref) => {
      if (!ref || !window.KoronusColony?.openRef) return false;
      return window.KoronusColony.openRef(ref.systemId, ref.kind, ref.id, state.language) !== false;
    },
    openTrait: (trait) => openBatchTrait(trait),
  };

  document.getElementById("resourcePanelClose")?.addEventListener("click", () => {
    closeResourcePanel();
    // "返回刚才界面": if opened from quest page, go back; otherwise just close.
    if (document.referrer && /quests\.html/.test(document.referrer)) window.history.back();
  });
  window.addEventListener("koronus:language-changed", () => {
    if (state.focusResource) focusResourceByName(state.focusResource);
  });

  window.addEventListener("resize", resizeCanvas);

  // Shared sidebar width: one value drives the sector map, the location map and
  // the merchant list. Re-fit the map whenever it changes.
  if (window.KoronusSidebar) {
    window.KoronusSidebar.init();
    window.KoronusSidebar.attach(sidebar, { resizer: document.getElementById("sectorSidebarResizer") });
    window.addEventListener("koronus:sidebar-width", () => {
      resizeCanvas();
      if (!state.hasInteracted) fitView();
      // The sector map runs a continuous rAF loop, so no explicit redraw here.
    });
  }

  // Deep links must not depend on the sector image finishing first: a cached
  // image can resolve before (or without) the load listener, which used to
  // leave ?map=&node= links on a blank loading screen.
  const deepLinkParams = new URLSearchParams(location.search);
  // 装备卡挂在 location.js 的弹窗 DOM 上，而 location.js 要等 DOMContentLoaded
  // 才初始化；app.js 末尾执行时还在解析期，直接调 openEquipment 会因 dom 未就绪静默失败。
  const runWhenDocumentReady = (callback) => {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", callback, { once: true });
    else callback();
  };
  const deepMapId = deepLinkParams.get("map");
  const deepSystemId = deepLinkParams.get("system");
  const deepNodeId = deepLinkParams.get("node");
  let deepLinkDone = false;
  function openDeepLocation(attempt = 0) {
    if (deepLinkDone || (!deepMapId && !deepSystemId)) return;
    if (!window.KoronusLocation) {
      if (attempt < 80) setTimeout(() => openDeepLocation(attempt + 1), 50);
      return;
    }
    deepLinkDone = true;
    setTimeout(() => window.KoronusLocation.open({
      kind: deepSystemId ? "system" : "map",
      id: deepSystemId || deepMapId,
      nodeId: deepNodeId || undefined,
    }), 0);
  }
  if (deepMapId || deepSystemId) openDeepLocation();

  // 图鉴「来源：商人」深链：?merchant=<id>&mitem=<uuid> 直接打开商人库存，
  // 并滚到那件商品所在的位置（商人没有地图点位，不能走 ?map=&node=）。
  const deepMerchantId = deepLinkParams.get("merchant");
  const deepMerchantItem = deepLinkParams.get("mitem");
  function openDeepMerchant(attempt = 0) {
    if (!window.KoronusMerchants?.open) {
      if (attempt < 80) setTimeout(() => openDeepMerchant(attempt + 1), 50);
      return;
    }
    window.KoronusMerchants.open(deepMerchantId, deepMerchantItem ? { itemUuid: deepMerchantItem } : {});
  }
  if (deepMerchantId) openDeepMerchant();

  // 批量检索 / 图鉴页跳转过来的深链：
  // ?colonyRef=<json{systemId,kind,id}> 直开殖民地项目 / 发展事件详情；
  // ?trait=<id|中文名> 打开特性卡；?equip=<uuid> 打开装备卡（含不在图鉴里的明细条目）。
  const deepColonyRef = deepLinkParams.get("colonyRef");
  if (deepColonyRef) {
    let ref = null;
    try { ref = JSON.parse(deepColonyRef); } catch (error) { ref = null; }
    if (ref && ref.systemId) {
      const openDeepColonyRef = (attempt = 0) => {
        if (!window.KoronusColony?.openRef) {
          if (attempt < 80) setTimeout(() => openDeepColonyRef(attempt + 1), 50);
          return;
        }
        window.KoronusColony.openRef(ref.systemId, ref.kind || "project", ref.id, state.language);
      };
      openDeepColonyRef();
    }
  }
  const deepTrait = deepLinkParams.get("trait");
  if (deepTrait) {
    const openDeepTrait = (attempt = 0) => {
      if (!window.KoronusLocation?.openEquipment) {
        if (attempt < 80) setTimeout(() => openDeepTrait(attempt + 1), 50);
        return;
      }
      openBatchTrait(deepTrait);
    };
    runWhenDocumentReady(() => openDeepTrait());
  }
  const deepEquip = deepLinkParams.get("equip");
  if (deepEquip) {
    const openDeepEquip = (attempt = 0) => {
      if (!window.KoronusLocation?.openEquipment) {
        if (attempt < 80) setTimeout(() => openDeepEquip(attempt + 1), 50);
        return;
      }
      openBatchItem(deepEquip);
    };
    runWhenDocumentReady(() => openDeepEquip());
  }

  mapImage.addEventListener("load", () => {
    state.imageReady = true;
    resizeCanvas();
    fitView();
    renderList();
    loadingScreen.classList.add("loaded");
    const hashId = decodeURIComponent(location.hash.replace(/^#system=/, ""));
    if (systemsById.has(hashId)) {
      selectSystem(hashId);
      // 边缘入口（虚空舰 / 虚空之影）没有星图坐标，不能把视图平移到 0,0。
      if (!EDGE_STORY_SYSTEMS.some((system) => system.id === hashId)) focusSystem(hashId);
    }
    const focusRes = new URLSearchParams(location.search).get("focusResource");
    if (focusRes) focusResourceByName(focusRes);
    const params = new URLSearchParams(location.search);
    const itemId = params.get("item");
    if (itemId) requestAnimationFrame(() => openCatalogItem(itemId));
    // 任何输入都算“有人在用”：接下来 1.2 秒保持满帧，之后自动进入低频空闲帧。
    ["pointermove", "pointerdown", "pointerup", "wheel", "keydown", "touchstart"].forEach((type) => {
      window.addEventListener(type, () => {
        state.lastInteract = performance.now();
      }, { passive: true });
    });
    // 首屏给 1.2 秒满帧，让地图阴影和脉冲按原样出现一次，再转低频。
    state.lastInteract = performance.now();
    requestAnimationFrame(draw);
  });

  mapImage.addEventListener("error", () => {
    loadingScreen.querySelector(".loading-title").textContent = ui("mapLoadFailedTitle");
    loadingScreen.querySelector(".loading-bar").hidden = true;
  });

  if (window.innerWidth <= 900) setSidebar(false);
  else setSidebar(true);
  document.querySelectorAll("[data-dlc]").forEach((button) => button.setAttribute("aria-pressed", "true"));
  initSystemNoteBox();

  // Right-click priority is global: close the topmost floating layer first.
  // Capture phase runs before the location canvas's own right-click handler,
  // otherwise an open equipment card / door popover would be skipped and the
  // map would go back one level. Only when nothing is open does the older
  // "right-click = back" logic below run.
  document.addEventListener("contextmenu", (event) => {
    const tag = (event.target && event.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || event.target?.isContentEditable) return;
    if (event.target?.closest?.(".story-tree-panel, .story-tree-ctx, .story-step-editor, .map-ctx")) return;
    // Edit modes own the right-click (format menu / annotation menu).
    if (window.KoronusText?.isEnabled?.() || window.KoronusAnnotations?.isMode?.("annotating")) return;
    if (window.KoronusLocation?.closeTopOverlay?.()) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    if (filterPopover && !filterPopover.hidden) {
      setFilterPopover(false);
      event.preventDefault();
      event.stopPropagation();
    }
  }, true);

  // Desktop right-click = back. If a modal/panel is open, close it via its own
  // X button (same effect as clicking X); otherwise navigate back one step.
  // Input devices only (skip synthetic/touch long-press contexts).
  document.addEventListener("contextmenu", (event) => {
    // Only act on desktop pointer contexts; ignore text inputs/editors so users
    // keep the native cut/copy/paste menu there.
    const tag = (event.target && event.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || event.target?.isContentEditable) return;
    // 剧情任务树自己的右键菜单（新增框体等）要独占右键，绝不触发「回退」。
    if (event.target?.closest?.(".story-tree-panel, .story-tree-ctx, .story-step-editor, .map-ctx")) return;
    event.preventDefault();
    const visible = (id) => {
      const el = document.getElementById(id);
      return el && !el.hidden && getComputedStyle(el).display !== "none";
    };
    const clickX = (id) => {
      const btn = document.getElementById(id);
      if (btn) { btn.click(); return true; }
      return false;
    };
    // Order: deepest/topmost modal first.
    if (visible("colonyView")) {
      const layer = document.getElementById("colonyDetail");
      if (layer && !layer.hidden) { clickX("colonyDetailClose") || document.querySelector("[data-colony-detail-close]")?.click(); }
      else document.querySelector("#colonyView [data-colony-close]")?.click();
      return;
    }
    if (visible("equipmentModal")) { clickX("equipmentClose"); return; }
    if (visible("merchantModal")) { clickX("merchantClose"); return; }
    if (visible("locationView")) { clickX("locationCloseDetail"); return; }
    if (visible("resourcePanel")) { clickX("resourcePanelClose"); return; }
    if (visible("routePanel")) { clickX("routeClose"); return; }
    if (visible("detailPanel")) { clickX("closeDetail"); return; }
    if (visible("mapChoice")) { clickX("mapChoiceClose"); return; }
    // 星系地图本身不再响应右键回退。以前这里会 history.back()，在星图上随手
    // 一点右键就退回图鉴 / 任务页，像是误触了浏览器后退。地图上右键只吞掉
    // 浏览器菜单，不改变所在页面。
  });

  // 启动时先跑一次备注修复：命中「假文本指纹」的那几条会被换回原文，
  // 其余备注（包括 12-03 之后新写的）原样保留。
  try { systemNotes(); } catch { /* 修复失败不影响页面 */ }

  setLanguage(INITIAL_LANGUAGE_MODE);
  initLanguageGate();
  resizeCanvas();
  renderList();
  mapImage.src = data.meta.image.web;
})();

