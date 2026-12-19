(() => {
  "use strict";

  // 从成就卡 / 侧栏搜索带过来的回跳地址：地图页一路返回到底时用它回成就，
  // 而不是回到星域。只接受站内页面，避免把外链塞进地址栏。
  const RETURN_URL = (() => {
    try {
      const value = new URLSearchParams(location.search).get("back") || "";
      return /^(?:\.\/)?(?:index|achievements|quests|catalog)\.html(?:[?#]|$)/.test(value) ? value : "";
    } catch (err) {
      return "";
    }
  })();

  const MESSAGES = {
    zh: {
      backSector: "返回星域",
      backAchievement: "返回成就",
      backSystem: "返回父星系",
      backSublocation: "返回子地点",
      backParent: "返回父地点",
      sublocationEyebrow: "子地点",
      systemEyebrow: "星系内部星图",
      mapEyebrow: "可降落地点",
      planetRecord: "星球记录",
      cacheRecord: "储藏点记录",
      pointRecord: "交互点记录",
      planetTag: "星球",
      cacheTag: "储藏点",
      pointTag: "交互点",
      lootTag: "太空战利品",
      lootRecord: "太空战利品记录",
      anomalyTag: "异常现象",
      anomalyRecord: "异常现象记录",
      spaceBattleTag: "海战",
      spaceBattleRecord: "海战记录",
      spaceBattleTitle: "敌人配置",
      spaceBattleDirect: "直接进入",
      spaceBattleStory: "剧情触发",
      spaceBattleRandom: "随机海战：这个节点可能进入以下 {count} 种配置之一。",
      spaceBattleConfig: "配置 {index}",
      spaceBattleInitial: "初始",
      spaceBattleReinforcement: "增援",
      spaceBattleStructure: "设施",
      spaceBattleHull: "舰体",
      spaceBattleShield: "护盾",
      spaceBattleArmour: "护甲",
      spaceBattleSpeed: "速度",
      spaceBattleEvasion: "闪避",
      spaceBattleInitiative: "先攻",
      spaceBattleRating: "军事评级",
      spaceBattleWeapons: "武器",
      spaceBattleNoWeapons: "未提取到武器",
      spaceBattleDamage: "伤害",
      spaceBattleRange: "射程",
      spaceBattleFore: "前",
      spaceBattlePort: "左",
      spaceBattleStarboard: "右",
      spaceBattleAft: "后",
      spaceBattleNoEnemies: "该区域没有提取到敌方单位。",
      spaceBattleLoot: "战利品",
      spaceBattleLootHint: "击毁这些舰船后的残骸打捞（舰船战利品表）",
      navMapHidden: "已永久删除「{name}」",
      navFolderRemoved: "已永久删除文件夹及其中 {count} 张地图",
      stationTag: "空间站",
      stationRecord: "空间站记录",
      hiddenTag: "隐藏警觉点",
      landableTag: "可降落",
      investigateTag: "可调查",
      eventsTitle: "事件",
      investigationStory: "调查剧情",
      investigationRewards: "调查奖励",
      investigationChoices: "调查点选择",
      storyLayer: "剧情",
      filterLabel: "筛选",
      storyStepSection: "剧情步骤",
      noRewardTag: "无直接奖励",
      choiceEffect: "影响：",
      choiceGroup: "选择",
      choiceResult: "选择后",
      choiceSharedResult: "以上选项的共同结果",
      flowCheckTitle: "检定",
      checkSuccess: "成功",
      checkFail: "失败",
      loopTag: "返回",
      untitledChoice: "未标注选项",
      randomTag: "随机",
      randomRewardNote: "「随机」表示每次获得的货舱战利品内容不同。",
      editRewards: "编辑奖励",
      saveRewards: "保存奖励",
      rewardEditorHint: "第一段是固定奖励，每行一条；用 === 分隔选项组，组内每行写「选项 → 奖励」，没有奖励就只写选项。",
      noteTitle: "调查笔记",
      notePlaceholder: "记录这个点位的线索、掉落或结论，可直接粘贴截图…",
      enemiesTitle: "敌方单位",
      resourcesTitle: "资源",
      itemsTitle: "储藏物品",
      questNoteTitle: "攻略步骤",
      npcGiftsTitle: "剧情赠予",
      checkTitle: "警觉检定",
      noEvents: "暂无事件记录",
      noResources: "暂无资源数据",
      noItems: "暂无物品数据",
      noMap: "尚未提取该星球的地点地图。",
      mapEmpty: "地图为空：这张图上没有可标记的储藏点、敌人或点位。",
      noMapButton: "地图尚未提取",
      enterMap: "进入地点地图",
      unknownName: "未命名",
      unknownItem: "未命名物品",
      detected: "警觉",
      equipment: "装备",
      item: "物品",
      loading: "正在展开地点地图",
      loadError: "地图贴图加载失败",
      missingImage: "此地点没有可用地图贴图。",
      noData: "未找到地点数据。",
      noEntry: "未找到请求的地点记录。",
      noParent: "未找到父星系数据，已返回星域。",
      hintSystem: "拖动平移 · 滚轮 / 双指缩放 · 单击查看 · 双击进入",
      hintMap: "拖动平移 · 滚轮 / 双指缩放 · 单击查看储藏点",
      hintStory: "拖动平移 · 滚轮 / 双指缩放 · 单击查看 · 双击进入",
      zoomIn: "放大地图",
      zoomOut: "缩小地图",
      fit: "重置地图视图",
      closeDetail: "关闭地点详情",
      canvasSystem: "星系内部互动地图，可拖动平移、滚轮或双指缩放，单击星球查看详情",
      canvasMap: "可降落地点互动地图，可拖动平移、滚轮或双指缩放，单击储藏点查看物品",
      systemMeta: "{planets} 颗星球 · {landings} 个可降落地点",
      mapMeta: "{caches} 个储藏点 · {hidden} 个隐藏警觉点",
      pointMeta: "{points} 个交互点",
      npcMeta: "{npcs} 个可交互 NPC",
      entranceMeta: "{entrances} 个区域出入口",
      npcRecord: "NPC 记录",
      npcTag: "NPC",
      entranceRecord: "区域出入口",
      entranceTag: "出入口",
      bossTag: "首领",
      doorTag: "入口",
      doorEyebrow: "子区域入口",
      doorLootTitle: "内部储藏点",
      doorEnemyTitle: "内部敌人",
      doorNpcTitle: "内部人物",
      doorDroppedTitle: "原版也无产出的容器",
      doorDroppedNote: "这些容器在原版游戏里同样是空产出（战利品表被删除或为空），单独列出以免误以为漏抓。",
      doorEmpty: "这个区域内部没有可拾取的储藏点，也没有常驻敌人。",
      doorInactive: "默认未激活",
      doorStaged: "战斗中生成",
      doorNoContent: "无内容",
      doorTargetUnknown: "未命名子区域",
      enemyBatchFight: "第 {n} 场",
      enemyBatchWave: "第 {n} 波",
      enemyBatchEncounter: "第 {n} 批",
      enemyGroupOther: "其他敌人",
      enemyGroupCount: "{n} 名",
      clusterEyebrow: "敌人集群",
      clusterDropsTitle: "该集群全部掉落",
      clusterDropTotal: "{n} 种掉落",
      enemyClusterPartial: "此处 {here} 名 · 该批次共 {total} 名",
      enemySummonBadge: "召唤",
      traitTag: "特性",
      traitEffects: "效果",
      traitSource: "获取途径",
      rewardOpenHint: "点击查看详情",
      doorEyebrow: "门后区域",
      jumpToArea: "点击前往 {area}",
      mapVersion: "版本",
      moreItems: "… +{count}",
      dc: "DC {value}",
      ariaView: "星系与地点地图",
      ariaPanel: "地点详情",
      ariaSidebar: "地点地图菜单",
      displayLanguage: "显示语言",
      filterCaches: "储藏点筛选",
      zoomControls: "地点地图缩放",
      closeEquipment: "关闭装备详情",
      cacheList: "储藏点列表",
      loadingEyebrow: "星图测绘",
      searchCache: "搜索储藏点或物品…",
      filterAll: "全部储藏点",
      filterEquipment: "有装备",
      filterHidden: "隐藏警觉点",
      filterEmpty: "空储藏点",
      sortEquipment: "装备优先",
      sortOriginal: "储藏点顺序",
      sortCargoGroup: "货舱种类优先",
      sortItemGroup: "具体物品优先",
      sortCaches: "储藏点排序",
      resizeSidebar: "调整侧边栏宽度",
      cacheNumber: "储藏点 {number}",
      hiddenShort: "隐藏",
      emptyCache: "空储藏点",
      equipmentType: "类型",
      chooseMap: "选择地点地图",
      chooseDestination: "选择目的地",
      chooseChapter: "选择章节",
      chapterTwo: "第二章",
      chapterFour: "第四章",
      chooseMapHint: "该地点包含多个游戏内地图，请选择要查看的区域。",
      shipExitTag: "离开点",
      leavePoint: "选择离开目的地",
      leavePointHint: "可前往落脚港其他区域，或返回虚空舰。",
      cancel: "取消",
      equipmentRecord: "装备记录",
      itemRecord: "物品记录",
      description: "描述",
      stats: "属性",
      effects: "效果",
      embeddedAbility: "内嵌能力",
      positiveEffect: "正面效果",
      negativeEffect: "负面效果",
      overdriveEffect: "电激（镀锌）能力",
      requirements: "装备前提",
      noDescription: "游戏内未提供描述。",
      noStats: "游戏内未提供可用属性。",
      dlc: "DLC",
      damage: "伤害",
      penetration: "护甲穿透",
      dodgeReduction: "闪避减免",
      rateOfFire: "射速",
      recoil: "后坐力",
      range: "射程",
      maxAmmo: "最大弹药",
      attackModes: "攻击方式",
      singleShot: "单发射击",
      burstFire: "连发射击",
      reload: "装填",
      ap: "行动点",
      editText: "编辑文本",
      editingText: "完成编辑",
      annotate: "备注 / 图片",
      locate: "定位",
      markerMode: "标点模式",
      markerHint: "左键拖动画箭头；右键任意点位、标识或已画的箭头弹出菜单删除；再次点按钮或按 Esc 退出。",
      deletedPoints: "已删除 {count} 个点位。",
      deletePointFailed: "没有可删除的点位。",
      placeMarker: "在此放置标识",
      filterKinds: "筛选地图点位",
      banterFilterLabel: "闲聊筛选",
      banterFilterAll: "全部队友",
      banterFilterAria: "按队友筛选闲聊点位",
      kind_equipment: "装备",
      kind_misc: "杂项",
      kind_npc: "NPC",
      kind_enemy: "敌人",
      kind_hint: "提示",
      enemyRecord: "敌人记录",
      enemyTag: "敌人",
      enemyDropsTitle: "携带装备",
      enemyNoDrops: "该敌人没有可掉落装备。",
      enemyOnMapLoad: "进图即在场",
      enemyProfileSection: "战斗档案",
      enemyAttributesTitle: "属性",
      enemyDefenseTitle: "防御",
      enemyAbilitiesTitle: "能力",
      enemyTraitsTitle: "特性",
      enemyNoAbilities: "该敌人没有额外主动能力。",
      enemyNoTraits: "该敌人没有额外被动特性。",
      enemyProfileMissing: "该敌人未收录属性档案，只能显示地图数据；生命值来自单位蓝图。",
      enemyDifficultyPreview: "难度预览",
      enemyDifficultyHint: "拖动切换全局难度，数值按源码公式实时换算",
      enemyCrLabel: "区域 CR {cr}",
      enemyCrUnknown: "区域 CR 未知",
      enemyDifficultyMods: "属性 {attr} · 生命 {hp} · 闪避 {dodge}",
      enemyDifficultyModsNone: "该难度无敌人属性修正",
      enemyHpBreakdown: "基础 {base} · 生命倍率 {percent}（{bonus}） · 坚韧 {toughness}",
      enemySourceNote: "按 MobStatManager、ModifiableValueHitPoints 与 RuleCalculateDodge/ParryChance 计算；未计入战斗中的临时 Buff。",
      enemyParryHint: "对近战的基础招架率，实际结算还要减去攻击方武器技能；手上没有近战武器时为 0。",
      enemyDynamicArmor: "战斗内护甲：{source} 每次受击后 +{absorb}% 吸收、+{deflect} 偏转，持续 1 轮，可叠加，战斗结束消失。",
      enemyDynamicArmorAbsorb: "战斗内护甲：{source} 每次受击后 +{absorb}% 吸收，持续 1 轮，可叠加，战斗结束消失。",
      enemyAbilityKind: "能力",
      enemyTraitKind: "特性",
      statStrength: "力量",
      statToughness: "坚韧",
      statAgility: "敏捷",
      statWeaponSkill: "武器技能",
      statBallisticSkill: "弹道技能",
      statPerception: "感知",
      statIntelligence: "智力",
      statWillpower: "意志",
      statFellowship: "社交",
      statHitPoints: "生命上限",
      statArmor: "护甲",
      statDeflection: "偏转",
      statDodge: "闪避",
      statParry: "招架",
      openDoorContents: "查看门后内容（{loot} 件物品 · {enemies} 名敌人）",
      doorTag: "门后区域",
      doorLootTitle: "储藏点",
      doorEnemyTitle: "敌人",
      doorDroppedTitle: "无法获取",
      doorLootCount: "{count} 件物品",
      doorEnemyCount: "{count} 名敌人",
      doorNpcCount: "{count} 名人物",
      doorDroppedCount: "{count} 个空容器",
      dropEmptyNoTable: "{count} 个容器在原版里就没有设置掉落表，因此永远无产出",
      dropEmptyDeleted: "{count} 个容器引用的掉落表已被原版删除，因此永远无产出",
      dropEmptyNoItems: "{count} 个容器的掉落表是空的，因此永远无产出",
      dropEmptyOther: "{count} 个容器在原版里没有产出",
      doorStorageIndex: "储藏点 {n}",
      doorLabelLoot: "{n} 储藏点",
      doorLabelEnemy: "{n} 敌人",
      doorLabelNpc: "{n} 人物",
      doorInteriorNote: "室内空间无原生地图，已列出室内储藏点",
      difficultyTier: "难度等级 {roman}",
      difficultySwarm: "集群杂兵",
      difficultyCommon: "普通",
      difficultyHard: "困难",
      difficultyElite: "精英",
      difficultyMiniBoss: "头目",
      difficultyBoss: "指挥官",
      difficultyChapterBoss: "强敌",
      doorStorageEquipment: "装备 ×{n}",
      doorDropCount: "{count} 掉落",
      doorEmpty: "该区域没有可获取内容。",
      addFavorite: "☆ 收藏",
      removeFavorite: "★ 已收藏",
      favoriteMap: "收藏地图",
    },
    en: {
      backSector: "Back to sector",
      backAchievement: "Back to achievements",
      backSystem: "Back to parent system",
      backSublocation: "Back to sublocation",
      backParent: "Back to parent location",
      sublocationEyebrow: "SUBLOCATION",
      systemEyebrow: "SYSTEM INTERIOR",
      mapEyebrow: "LANDING SITE",
      planetRecord: "PLANET RECORD",
      cacheRecord: "CACHE RECORD",
      pointRecord: "INTERACTION RECORD",
      planetTag: "Planet",
      cacheTag: "Cache",
      pointTag: "Interaction",
      lootTag: "Space loot",
      lootRecord: "SPACE LOOT RECORD",
      anomalyTag: "Anomaly",
      anomalyRecord: "ANOMALY RECORD",
      spaceBattleTag: "Space battle",
      spaceBattleRecord: "SPACE BATTLE RECORD",
      spaceBattleTitle: "Enemy loadout",
      spaceBattleDirect: "Direct entry",
      spaceBattleStory: "Story trigger",
      spaceBattleRandom: "Random battle: this pin can enter one of {count} possible loadouts.",
      spaceBattleConfig: "Loadout {index}",
      spaceBattleInitial: "Initial",
      spaceBattleReinforcement: "Reinforcement",
      spaceBattleStructure: "Structure",
      spaceBattleHull: "Hull",
      spaceBattleShield: "Shield",
      spaceBattleArmour: "Armour",
      spaceBattleSpeed: "Speed",
      spaceBattleEvasion: "Evasion",
      spaceBattleInitiative: "Initiative",
      spaceBattleRating: "Military rating",
      spaceBattleWeapons: "Weapons",
      spaceBattleNoWeapons: "No weapons extracted",
      spaceBattleDamage: "Damage",
      spaceBattleRange: "Range",
      spaceBattleFore: "fore",
      spaceBattlePort: "port",
      spaceBattleStarboard: "starboard",
      spaceBattleAft: "aft",
      spaceBattleNoEnemies: "No hostile units were extracted for this area.",
    spaceBattleLoot: "Salvage",
    spaceBattleLootHint: "Wreck salvage from destroying these ships (ship loot table)",
      navMapHidden: "Permanently deleted \"{name}\"",
      navFolderRemoved: "Permanently deleted folder and {count} map(s)",
      stationTag: "Station",
      stationRecord: "STATION RECORD",
      hiddenTag: "Hidden detection",
      landableTag: "Landable",
      investigateTag: "Investigable",
      eventsTitle: "Events",
      investigationStory: "Investigation story",
      investigationRewards: "Investigation rewards",
      investigationChoices: "Investigation choices",
      storyLayer: "Story",
      filterLabel: "Filter",
      storyStepSection: "Story steps",
      noRewardTag: "No direct reward",
      choiceEffect: "Effect: ",
      choiceGroup: "Choices",
      choiceResult: "Result",
      choiceSharedResult: "Shared result for the choices above",
      flowCheckTitle: "Check",
      checkSuccess: "Success",
      checkFail: "Failure",
      loopTag: "Return",
      untitledChoice: "Untitled choice",
      randomTag: "Random",
      randomRewardNote: "\"Random\" means the cargo loot differs each time.",
      editRewards: "Edit rewards",
      saveRewards: "Save rewards",
      rewardEditorHint: "First block is fixed rewards, one per line; separate choice groups with ===, one line per choice as \"choice → reward\"; omit the arrow when there is no reward.",
      noteTitle: "Investigation notes",
      notePlaceholder: "Notes for this point — clues, drops, conclusions. Screenshots can be pasted.",
      enemiesTitle: "Enemy units",
      resourcesTitle: "Resources",
      itemsTitle: "Cached items",
      questNoteTitle: "Walkthrough",
      npcGiftsTitle: "Story gifts",
      checkTitle: "Detection check",
      noEvents: "No event records available",
      noResources: "No resource data available",
      noItems: "No item data available",
      noMap: "No landing-site map has been extracted for this planet.",
      mapEmpty: "This map is empty: no caches, enemies or points of interest were extracted.",
      noMapButton: "Map not extracted",
      enterMap: "Enter landing site",
      unknownName: "Unnamed",
      unknownItem: "Unnamed item",
      detected: "DETECTION",
      equipment: "Equipment",
      item: "Item",
      loading: "Expanding location chart",
      loadError: "The map image could not be loaded",
      missingImage: "No map image is available for this location.",
      noData: "No location data was found.",
      noEntry: "The requested location record was not found.",
      noParent: "The parent system could not be found; returning to the sector.",
      hintSystem: "Drag to pan · Wheel / pinch to zoom · Click for details · Double-click to land",
      hintMap: "Drag to pan · Wheel / pinch to zoom · Click a cache to inspect its items",
      hintStory: "Drag to pan · Wheel / pinch to zoom · Click for details · Double-click to enter",
      zoomIn: "Zoom in",
      zoomOut: "Zoom out",
      fit: "Reset map view",
      closeDetail: "Close location details",
      canvasSystem: "Interactive system map. Drag to pan, wheel or pinch to zoom, and click a planet for details.",
      canvasMap: "Interactive landing-site map. Drag to pan, wheel or pinch to zoom, and click a cache for details.",
      systemMeta: "{planets} planets · {landings} landing sites",
      mapMeta: "{caches} caches · {hidden} hidden detection points",
      pointMeta: "{points} interaction points",
      npcMeta: "{npcs} interactive NPCs",
      entranceMeta: "{entrances} area exits",
      npcRecord: "NPC RECORD",
      npcTag: "NPC",
      entranceRecord: "AREA EXIT",
      entranceTag: "Exit",
      bossTag: "Boss",
      doorTag: "Entrance",
      doorEyebrow: "SUB-AREA ENTRANCE",
      doorLootTitle: "Stashes inside",
      doorEnemyTitle: "Enemies inside",
      doorNpcTitle: "People inside",
      doorDroppedTitle: "Containers empty in the base game",
      doorDroppedNote: "These containers yield nothing in the base game either (deleted or empty loot table); listed so nothing looks missed.",
      doorEmpty: "This area holds no obtainable stash and no standing enemies.",
      doorInactive: "Inactive by default",
      doorStaged: "Spawns during combat",
      doorNoContent: "No content",
      doorTargetUnknown: "Unnamed sub-area",
      enemyBatchFight: "Fight {n}",
      enemyBatchWave: "Wave {n}",
      enemyBatchEncounter: "Encounter {n}",
      enemyGroupOther: "Other enemies",
      enemyGroupCount: "{n} present",
      clusterEyebrow: "Enemy group",
      clusterDropsTitle: "Everything this group drops",
      clusterDropTotal: "{n} kinds of drop",
      enemyClusterPartial: "{here} here · {total} in this wave",
      enemySummonBadge: "Summoned",
      traitTag: "Trait",
      traitEffects: "Effects",
      traitSource: "Source",
      rewardOpenHint: "Click for details",
      doorEyebrow: "Behind this door",
      jumpToArea: "Click to travel to {area}",
      mapVersion: "Version",
      moreItems: "… +{count}",
      dc: "DC {value}",
      ariaView: "System and location maps",
      ariaPanel: "Location details",
      ariaSidebar: "Location map menu",
      displayLanguage: "Display language",
      filterCaches: "Cache filter",
      zoomControls: "Location map zoom",
      closeEquipment: "Close equipment details",
      cacheList: "Cache list",
      loadingEyebrow: "ASTROGRAPHIC CARTOGRAPHY",
      searchCache: "Search caches or items…",
      filterAll: "All caches",
      filterEquipment: "With equipment",
      filterHidden: "Hidden detection",
      filterEmpty: "Empty caches",
      sortEquipment: "Equipment first",
      sortOriginal: "Cache order",
      sortCargoGroup: "Cargo type first",
      sortItemGroup: "Specific item first",
      sortCaches: "Cache sorting",
      resizeSidebar: "Resize sidebar",
      cacheNumber: "Cache {number}",
      hiddenShort: "Hidden",
      emptyCache: "Empty cache",
      equipmentType: "Type",
      chooseMap: "Choose a location map",
      chooseDestination: "Choose a destination",
      chooseChapter: "Choose a chapter",
      chapterTwo: "Chapter 2",
      chapterFour: "Chapter 4",
      chooseMapHint: "This location contains multiple in-game maps. Choose an area to view.",
      shipExitTag: "Exit",
      leavePoint: "Choose where to leave",
      leavePointHint: "Travel to another Footfall area, or return to the voidship.",
      cancel: "Cancel",
      equipmentRecord: "EQUIPMENT RECORD",
      itemRecord: "ITEM RECORD",
      description: "Description",
      stats: "Statistics",
      effects: "Effects",
      embeddedAbility: "Embedded ability",
      positiveEffect: "Positive effect",
      negativeEffect: "Negative effect",
      overdriveEffect: "Overdrive ability",
      requirements: "Requirements",
      noDescription: "No in-game description is available.",
      noStats: "No in-game statistics are available.",
      dlc: "DLC",
      damage: "Damage",
      penetration: "Armour Penetration",
      dodgeReduction: "Dodge reduction",
      rateOfFire: "Rate of Fire",
      recoil: "Recoil",
      range: "Range",
      maxAmmo: "Max Ammo",
      attackModes: "Attack Modes",
      singleShot: "Single Shot",
      burstFire: "Burst Fire",
      reload: "Reload",
      ap: "AP",
      editText: "Edit text",
      editingText: "Finish editing",
      annotate: "Notes / images",
      locate: "Locate",
      markerMode: "Markers",
      markerHint: "Drag with the left button to draw an arrow; right-click any point, marker or drawn arrow for the delete menu; click the button again or press Esc to finish.",
      deletedPoints: "Deleted {count} point(s).",
      deletePointFailed: "No point to delete there.",
      placeMarker: "Place a marker here",
      filterKinds: "Filter map points",
      banterFilterLabel: "Banter filter",
      banterFilterAll: "All companions",
      banterFilterAria: "Filter banter points by companion",
      kind_equipment: "Equipment",
      kind_misc: "Misc",
      kind_npc: "NPC",
      kind_enemy: "Enemy",
      kind_hint: "Hint",
      enemyRecord: "ENEMY RECORD",
      enemyTag: "Enemy",
      enemyDropsTitle: "Carried equipment",
      enemyNoDrops: "This enemy carries no droppable equipment.",
      enemyOnMapLoad: "Present on entry",
      enemyProfileSection: "COMBAT PROFILE",
      enemyAttributesTitle: "Attributes",
      enemyDefenseTitle: "Defence",
      enemyAbilitiesTitle: "Abilities",
      enemyTraitsTitle: "Traits",
      enemyNoAbilities: "This enemy has no extra active abilities.",
      enemyNoTraits: "This enemy has no extra passive traits.",
      enemyProfileMissing: "No unit blueprint was found for this enemy; only map data is shown.",
      enemyDifficultyPreview: "Difficulty preview",
      enemyDifficultyHint: "Drag to change the global difficulty; values follow the source formulas.",
      enemyCrLabel: "Area CR {cr}",
      enemyCrUnknown: "Area CR unknown",
      enemyDifficultyMods: "Attributes {attr} · Health {hp} · Dodge {dodge}",
      enemyDifficultyModsNone: "No enemy modifiers at this difficulty",
      enemyHpBreakdown: "Base {base} · HP multiplier {percent} ({bonus}) · Toughness {toughness}",
      enemySourceNote: "Computed from MobStatManager, ModifiableValueHitPoints and RuleCalculateDodge/ParryChance; temporary combat buffs are not included.",
      enemyParryHint: "Base melee parry before the attacker's weapon skill is subtracted; 0 when no melee weapon is held.",
      enemyDynamicArmor: "In-combat armour: {source} grants +{absorb}% absorption and +{deflect} deflection after each hit, 1 round, stacking, gone when combat ends.",
      enemyDynamicArmorAbsorb: "In-combat armour: {source} grants +{absorb}% absorption after each hit, 1 round, stacking, gone when combat ends.",
      enemyAbilityKind: "Ability",
      enemyTraitKind: "Trait",
      statStrength: "Strength",
      statToughness: "Toughness",
      statAgility: "Agility",
      statWeaponSkill: "Weapon skill",
      statBallisticSkill: "Ballistic skill",
      statPerception: "Perception",
      statIntelligence: "Intelligence",
      statWillpower: "Willpower",
      statFellowship: "Fellowship",
      statHitPoints: "Max HP",
      statArmor: "Armour",
      statDeflection: "Deflection",
      statDodge: "Dodge",
      statParry: "Parry",
      openDoorContents: "Show contents ({loot} items · {enemies} enemies)",
      doorTag: "Area behind door",
      doorLootTitle: "Stashes",
      doorEnemyTitle: "Enemies",
      doorDroppedTitle: "Not obtainable",
      doorLootCount: "{count} items",
      doorEnemyCount: "{count} enemies",
      doorNpcCount: "{count} people",
      doorDroppedCount: "{count} empty containers",
      dropEmptyNoTable: "{count} containers have no loot table even in the base game, so they never yield anything",
      dropEmptyDeleted: "{count} containers point at a loot table the base game deleted, so they never yield anything",
      dropEmptyNoItems: "{count} containers have an empty loot table, so they never yield anything",
      dropEmptyOther: "{count} containers yield nothing in the base game",
      doorStorageIndex: "Container {n}",
      doorLabelLoot: "{n} stashes",
      doorLabelEnemy: "{n} enemies",
      doorLabelNpc: "{n} people",
      doorInteriorNote: "No native map exists for this interior; its stashes are listed below.",
      difficultyTier: "Tier {roman}",
      difficultySwarm: "Swarm",
      difficultyCommon: "Common",
      difficultyHard: "Hard",
      difficultyElite: "Elite",
      difficultyMiniBoss: "Mini-boss",
      difficultyBoss: "Commander",
      difficultyChapterBoss: "Chapter boss",
      doorStorageEquipment: "equipment ×{n}",
      doorDropCount: "{count} drops",
      doorEmpty: "Nothing obtainable in this area.",
      addFavorite: "☆ Favorite",
      removeFavorite: "★ Favorited",
      favoriteMap: "Favorite map",
    },
  };

  const state = {
    open: false,
    current: null,
    language: "zh",
    bilingual: false,
    width: 0,
    height: 0,
    dpr: 0,
    scale: 1,
    fitScale: 1,
    minScale: 0.01,
    maxScale: 8,
    offsetX: 0,
    offsetY: 0,
    imageWidth: 0,
    imageHeight: 0,
    coordinateScale: 1,
    content: { x: 0, y: 0, width: 1, height: 1 },
    image: null,
    imageReady: false,
    errorKey: null,
    selected: null,
    footfallChapter: null,
    // The list the current map was opened from.  Keep this while viewing a
    // map so clicking a card does not switch the sidebar to a different
    // story/chapter layout and make the user's order look reverted.
    navScope: null,
    hovered: null,
    // 成就奖杯层：悬停的奖杯、弹层正在展示的成就序号（画选中环用）。
    hoveredTrophy: null,
    selectedTrophyNum: null,
    trophyDrag: null,
    storyArrowTarget: null,
    storyArrowSeq: null,
    storyArrowHoverKey: "",
    cameraAnimation: 0,
    pointers: new Map(),
    gesture: null,
    pinch: null,
    lastTap: null,
    suppressDblClickUntil: 0,
    hasSize: false,
    hasInteracted: false,
    frame: 0,
    bgCache: null,
    wheelFrame: 0,
    wheelDelta: 0,
    wheelPoint: null,
    zoomActive: false,
    zoomTimer: 0,
    sidebarWidth: 0,
    loadToken: 0,
    toastTimer: 0,
    cacheSearch: "",
    // Checkbox groups (equipment / misc / npc / banter / enemy / door / mechanism / trap / hint / entrance / achievement).
    // An empty set means "show nothing of that kind"; all start checked.
    kinds: { equipment: true, misc: true, npc: true, banter: true, enemy: true, door: true, mechanism: true, trap: true, hint: true, entrance: true, achievement: true },
    // 左侧边栏的闲聊筛选：按说话人 short key（如 Abelard）筛选闲聊点位。
    banterCompanion: "",
    contextPoint: null,
    doorNode: null,
    equipmentItem: null,
    // Freehand arrow being dragged in marker mode. Screen points are kept so
    // the preview follows the pointer 1:1; normalized endpoints are committed
    // only on pointerup.
    arrowDraft: null,
    // Global difficulty used by the enemy stat preview. 2 == Normal, the same
    // index as KORONUS_ENEMY_PROFILES.globalDifficulties.
    enemyDifficulty: (() => {
      try {
        const raw = localStorage.getItem("koronus.enemyDifficulty");
        if (raw === null) return 2;
        const saved = Number(raw);
        return Number.isInteger(saved) && saved >= 0 && saved <= 7 ? saved : 2;
      } catch (error) {
        return 2;
      }
    })(),
    // 亡者行军星图上的剧情执行线（书形标点 + 任务名 + 蓝线）默认开启。
    storyLayer: (() => {
      try {
        return localStorage.getItem("koronus.dlc4StoryLayer") !== "0";
      } catch (error) {
        return true;
      }
    })(),
    // 亡者行军左上筛选：默认可调查 / 队友任务 / 什么也没有三类全开；空集合表示全关。
    dlc4Filters: new Set(["investigate", "ally", "plain"]),
    // 场景脚印路线改由 DOM/SVG 界面层绘制：可悬停高亮、点击单独查看。
    // 置为 true 后，canvas 只保留编号徽标与图例，不再重复画线。
    sceneRouteUI: false,
    sceneRouteIsolated: null,
  };

  // Sidebar width is owned by the shared controller in sidebar.js so the sector
  // map, the location map and the merchant list all resize together.
  const sidebar = () => window.KoronusSidebar;

  let dom = null;
  let pendingOpen = null;
  let initialized = false;
  let resizeObserver = null;
  let sceneRouteView = null;
  let sceneRouteHoverHandler = null;

  // Star-chart space battles, keyed by `<systemId>|<nodeId>`. The index is
  // generated by tools/build_space_combat_map.py from authored blueprint links,
  // not from node names: several pins called "Space Battle" are plain scenes,
  // and several ordinary-looking derelicts are real fights.
  const SPACE_BATTLES = (window.KORONUS_SPACE_COMBATS && window.KORONUS_SPACE_COMBATS.battles) || {};
  const SPACE_BATTLE_LINKS = window.KORONUS_SPACE_BATTLE_LINKS || {};

  function spaceBattleLink(battle) {
    if (!battle || !battle.systemId || !battle.nodeId) return null;
    return SPACE_BATTLE_LINKS[`${battle.systemId}|${battle.nodeId}`] || null;
  }

  // Footfall's leave-point chooser needs short, chapter-qualified labels so
  // the Chapter 2 Atrium, Chapter 4 Atrium and Liege's Residence stay distinct.
  const SHIP_EXIT_LABELS = {
    "footfall-atrium": { zh: "落脚港中庭（第二章）", en: "Footfall Atrium (Chapter 2)" },
    "footfall-atrium-ch4": { zh: "落脚港中庭（第四章）", en: "Footfall Atrium (Chapter 4)" },
    "footfall-palace": { zh: "总督府邸（第二章）", en: "Liege's Residence (Chapter 2)" },
    "footfall-palace-ch4": { zh: "总督府邸（第四章）", en: "Liege's Residence (Chapter 4)" },
    "footfall-slums": { zh: "落脚港阴影区", en: "Footfall Shadow Quarters" },
    "footfall-docks": { zh: "落脚港阿尔法罗霍港口", en: "Footfall Void Dock Alpha-Rho" },
    "footfall-canteena": { zh: "殉道之魂号（第二章）", en: "Martyr's Endurance (Chapter 2)" },
    "footfall-canteena-ch4": { zh: "殉道之魂号（第四章）", en: "Martyr's Endurance (Chapter 4)" },
  };

  function spaceBattleFor(node) {
    if (!node || !state.current) return null;
    if (state.current.kind !== "system") return null;
    return SPACE_BATTLES[`${state.current.id}|${node.id}`] || null;
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function finiteNumber(value) {
    return typeof value === "number" && Number.isFinite(value);
  }

  function positiveNumber(value, fallback) {
    return finiteNumber(value) && value > 0 ? value : fallback;
  }

  function t(key) {
    return MESSAGES[state.language][key] || MESSAGES.zh[key] || key;
  }

  function format(key, values) {
    return Object.entries(values).reduce(
      (text, [name, value]) => text.replaceAll(`{${name}}`, String(value)),
      t(key),
    );
  }

  // Two separate native mechanics, deliberately kept apart:
  //   1) the difficulty TIER   -- an ordinal 1..7 shown in game as a Roman
  //      numeral on the enemy icon (encyclopedia glossary "DifficultyTier":
  //      "以图标中的罗马数字 I 到 VII 表示"). The order comes straight from
  //      BlueprintDifficultyRoot.UnitDifficultyFacts, which lists the seven
  //      DifficultyType entries in authoring order.
  //   2) the difficulty TITLE   -- flavour rank used by the mob-stat manager
  //      (Troops / Elite / Commander features, plus Swarm's own feature).
  // Neither is derived from the other; a "Commander" is not necessarily tier
  // VI in every encounter, so both are rendered independently.
  const DIFFICULTY_ORDER = [
    "Swarm", "Common", "Hard", "Elite", "MiniBoss", "Boss", "ChapterBoss",
  ];
  const DIFFICULTY_TITLE_KEY = {
    Swarm: "difficultySwarm",
    Common: "difficultyCommon",
    Hard: "difficultyHard",
    Elite: "difficultyElite",
    MiniBoss: "difficultyMiniBoss",
    Boss: "difficultyBoss",
    ChapterBoss: "difficultyChapterBoss",
  };
  const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII"];

  function difficultyTitle(raw) {
    if (!raw) return "";
    const key = DIFFICULTY_TITLE_KEY[raw];
    return key ? t(key) : String(raw);
  }

  function difficultyRoman(raw) {
    const index = DIFFICULTY_ORDER.indexOf(raw);
    return index >= 0 ? ROMAN[index] : "";
  }

  // ---------- enemy combat profile (native stats / facts / difficulty preview) ----------
  const ENEMY_DATA = window.KORONUS_ENEMY_PROFILES || {
    globalDifficulties: [], maps: {}, facts: {}, units: {},
  };
  const ENEMY_ATTRIBUTE_LAYOUT = [
    { key: "WS", icon: "weapon-skill", src: "assets/icons/stats/weapon-skill.png", label: "statWeaponSkill" },
    { key: "BS", icon: "ballistic-skill", src: "assets/icons/stats/ballistic-skill.png", label: "statBallisticSkill" },
    { key: "S", icon: "strength", src: "assets/icons/stats/strength.png", label: "statStrength" },
    { key: "T", icon: "toughness", src: "assets/icons/stats/toughness.png", label: "statToughness" },
    { key: "A", icon: "agility", src: "assets/icons/stats/agility.png", label: "statAgility" },
    { key: "Per", icon: "perception", src: "assets/icons/stats/perception.png", label: "statPerception" },
    { key: "I", icon: "intelligence", src: "assets/icons/stats/intelligence.png", label: "statIntelligence" },
    { key: "WP", icon: "willpower", src: "assets/icons/stats/willpower.png", label: "statWillpower" },
    { key: "Fel", icon: "fellowship", src: "assets/icons/stats/fellowship.png", label: "statFellowship" },
  ];
  const ENEMY_DEFENCE_LAYOUT = [
    { key: "hp", icon: "hp", src: "assets/icons/stats/hp.png", label: "statHitPoints" },
    { key: "armor", icon: "armor", src: "assets/icons/stats/armor.png", label: "statArmor" },
    { key: "deflection", icon: "deflection", src: "assets/icons/stats/deflection.png", label: "statDeflection" },
    { key: "dodge", icon: "dodge", src: "assets/icons/stats/dodge.png", label: "statDodge" },
    { key: "parry", icon: "parry", src: "assets/icons/stats/parry.png", label: "statParry" },
  ];

  function enemyProfileOf(node) {
    const id = String((node && node.unitGuid) || "").toLowerCase();
    return (ENEMY_DATA.units && ENEMY_DATA.units[id]) || null;
  }

  function enemyDifficultyPreset() {
    const list = ENEMY_DATA.globalDifficulties || [];
    return list[state.enemyDifficulty] || list[2] || {
      key: "Normal", name: { zh: "普通", en: "Normal" }, npcAttributes: 0, enemyHitPoints: 0, enemyDodge: 0,
    };
  }

  function currentAreaChallenge() {
    const id = state.current && state.current.entry && state.current.entry.id;
    const row = id && ENEMY_DATA.maps ? ENEMY_DATA.maps[id] : null;
    const cr = row ? Number(row.cr) : NaN;
    // cr 0 means the area blueprint was never resolved; treating it as a real
    // challenge rating would drop every stat to the CR-0 floor.
    if (Number.isFinite(cr) && cr > 0) return { cr, known: true };
    return { cr: 15, known: false };
  }

  // BlueprintUnit.GetDifficultyBaseStatInternal, verbatim. `role` is the
  // primary/secondary verdict produced by MobStatHelper for this unit.
  function enemyDifficultyBase(profile, stat, difficultyIndex, cr) {
    if (stat === "T") {
      // NotModified units keep the Toughness written in the blueprint;
      // MobStatManager's difficulty-base override does not touch them.
      if (profile.toughness && profile.toughness.notModified) {
        return Number(profile.toughness.modifier) || 0;
      }
      const t = difficultyIndex > 1 ? 0.9 : 0.6;
      const base = 5 * Math.floor((27 + t * cr + (cr >= 15 ? 4.6 : 0) + (cr >= 34 ? 8 : 0)) / 5);
      const step = cr >= 25 ? 10 : 5;
      return base + difficultyIndex * step;
    }
    const role = (profile.role && profile.role[stat]) || "none";
    const table = [
      [20, 20, 25, 0.50, 0.65], // Swarm
      [20, 20, 30, 0.60, 0.75], // Common
      [20, 25, 30, 0.70, 0.85], // Hard
      [20, 30, 35, 0.80, 1.05], // Elite
      [25, 30, 40, 0.90, 1.15], // MiniBoss
      [30, 35, 45, 0.00, 1.30], // Boss
      [35, 40, 50, 1.10, 1.45], // ChapterBoss
    ];
    const row = table[difficultyIndex] || table[1];
    if (role === "primary") return row[2] + Math.floor((cr * row[4]) / 5) * 5;
    if (role === "secondary") {
      if (difficultyIndex === 5) return 35 + Math.floor(cr / 5) * 5;
      return row[1] + Math.floor((cr * row[3]) / 5) * 5;
    }
    return row[0];
  }

  function enemySigned(value) {
    const n = Number(value) || 0;
    return `${n > 0 ? "+" : ""}${n}`;
  }

  function enemyPercent(value) {
    const n = Math.round((Number(value) || 0) * 10) / 10;
    return `${n > 0 ? "+" : ""}${n}%`;
  }

  function enemyComputedStats(profile) {
    const preset = enemyDifficultyPreset();
    const { cr, known } = currentAreaChallenge();
    const crScaling = Number(ENEMY_DATA.meta && ENEMY_DATA.meta.crScaling) || 15;
    const crFactor = Math.max(0, Math.min(cr / crScaling, 1));
    const difficultyList = ENEMY_DATA.unitDifficulties || [];
    const difficultyAt = difficultyList.indexOf(profile.unitDifficulty);
    const difficultyIndex = Math.max(0, Math.min(difficultyAt >= 0 ? difficultyAt : 1, 6));
    // SettingsHelper.CalculateCRModifier returns 1 for negative settings, so
    // Story/Normal penalties stay at full strength while Hard/Unfair buffs
    // ramp up with area CR. HP uses the raw setting (no CR scaling).
    const scaling = preset.ignoreCrScaling ? 1 : crFactor;
    const attrPercent = preset.npcAttributes < 0 ? preset.npcAttributes : preset.npcAttributes * scaling;
    const dodgeMod = preset.enemyDodge < 0
      ? preset.enemyDodge
      : Math.trunc(preset.enemyDodge * scaling);
    const hpPercent = preset.enemyHitPoints;
    const attrFactor = 1 + attrPercent / 100;

    const attrs = {};
    if (profile.army) {
      for (const short of Object.keys(profile.role || {})) {
        const base = enemyDifficultyBase(profile, short, difficultyIndex, cr);
        const keepBase = short === "T" && profile.toughness && profile.toughness.notModified;
        attrs[short] = keepBase ? base : Math.trunc(base * attrFactor);
      }
    } else {
      Object.assign(attrs, profile.legacy || {});
    }
    for (const item of ENEMY_ATTRIBUTE_LAYOUT) attrs[item.key] = Number(attrs[item.key]) || 0;

    // Both modifiers are percentages of the base MaxHP and they add up:
    // HP = MaxHP * (1 + life% + floor(T/10) * step%).
    // Checked against 拒生花: 2500 * (1 + 100% + 1 * 15%) = 5375.
    const hpStep = Math.min(difficultyIndex + 1, 3) * 5;
    const hpBonus = Math.trunc((profile.maxHP * hpPercent) / 100);
    const boostedBaseHP = profile.maxHP + hpBonus;
    const toughnessRanks = Math.max(0, Math.trunc((Number(attrs.T) || 0) / 10));
    const toughnessBonus = Math.trunc((profile.maxHP * toughnessRanks * hpStep) / 100);
    const hitPoints = Math.max(0, boostedBaseHP + toughnessBonus);

    const armor = profile.armor || { absorption: 0, deflection: 0, dodgePenalty: 0 };
    const passive = profile.passive || {};
    let dodgeValue = 30 + (attrs.A || 0) + dodgeMod + (Number(passive.dodgeFlat) || 0);
    dodgeValue = Math.trunc(dodgeValue * (1 + ((Number(passive.dodgePercent) || 0) - (Number(armor.dodgePenalty) || 0)) / 100));
    dodgeValue = Math.trunc(dodgeValue * (Number(passive.dodgeMultiplier) || 1));
    let dodge = dodgeValue;
    if (passive.autoDodge) dodge = 100;
    else if (passive.neverDodge) dodge = 0;
    dodge = Math.max(0, Math.min(95, dodge));

    let parryValue = 20 + (attrs.WS || 0) + (Number(passive.parryFlat) || 0);
    parryValue = Math.trunc(parryValue * (1 + (Number(passive.parryPercent) || 0) / 100));
    let parry = profile.canParry ? parryValue : 0;
    if (passive.autoParry) parry = 100;
    else if (passive.neverParry) parry = 0;
    parry = Math.max(0, Math.min(95, parry));

    return {
      preset, cr, known, crFactor, difficultyIndex,
      attrPercent, dodgeMod, hpPercent,
      attrs, hitPoints, toughnessBonus, hpBonus, boostedBaseHP,
      armorAbsorption: Number(armor.absorption) || 0,
      armorDeflection: Number(armor.deflection) || 0,
      dynamicArmor: Array.isArray(profile.dynamicArmor) ? profile.dynamicArmor : [],
      dodge, parry,
    };
  }

  function enemyIcon(path, className = "enemy-stat-icon") {
    const img = document.createElement("img");
    img.className = className;
    img.src = path;
    img.alt = "";
    img.loading = "lazy";
    img.draggable = false;
    return img;
  }

  function renderEnemyProfile(body, profile) {
    const stats = enemyComputedStats(profile);
    const head = makeElement("div", "enemy-profile-head");
    head.append(makeElement("span", "enemy-profile-title", t("enemyProfileSection")));
    head.append(makeElement("span", "enemy-profile-difficulty", localized(stats.preset.name)));
    head.append(makeElement("span", "enemy-profile-cr",
      stats.known ? format("enemyCrLabel", { cr: stats.cr }) : t("enemyCrUnknown")));
    body.append(head);

    body.append(makeElement("h3", "detail-section-title", t("enemyAttributesTitle")));
    const statGrid = makeElement("div", "enemy-stat-grid");
    ENEMY_ATTRIBUTE_LAYOUT.forEach((item) => {
      const cell = makeElement("div", "enemy-stat");
      cell.append(enemyIcon(item.src));
      cell.append(makeElement("span", "enemy-stat-label", t(item.label)));
      cell.append(makeElement("strong", "enemy-stat-value", String(stats.attrs[item.key] || 0)));
      statGrid.append(cell);
    });
    body.append(statGrid);

    const hpNote = makeElement("p", "enemy-hp-breakdown", format("enemyHpBreakdown", {
      base: profile.maxHP,
      percent: enemyPercent(stats.hpPercent),
      bonus: enemySigned(stats.hpBonus),
      toughness: enemySigned(stats.toughnessBonus),
    }));
    body.append(hpNote);

    body.append(makeElement("h3", "detail-section-title", t("enemyDefenseTitle")));
    const defenceGrid = makeElement("div", "enemy-defence-grid");
    ENEMY_DEFENCE_LAYOUT.forEach((item) => {
      const cell = makeElement("div", "enemy-defence");
      cell.append(enemyIcon(item.src));
      const copy = makeElement("span", "enemy-defence-copy");
      copy.append(makeElement("span", "enemy-stat-label", t(item.label)));
      let value = "";
      if (item.key === "hp") value = String(stats.hitPoints);
      else if (item.key === "armor") value = `${stats.armorAbsorption}%`;
      else if (item.key === "deflection") value = String(stats.armorDeflection);
      else if (item.key === "dodge") value = `${stats.dodge}%`;
      else if (item.key === "parry") value = `${stats.parry}%`;
      copy.append(makeElement("strong", "enemy-stat-value", value));
      cell.append(copy);
      if (item.key === "parry") cell.title = t("enemyParryHint");
      defenceGrid.append(cell);
    });
    body.append(defenceGrid);

    // 有些单位的护甲不在静态面板上：蓝图本身没有甲，靠受击触发的特性临时加
    //（例如铸造审查师的“自适应护甲”），所以基础值看起来是 0。
    const dynamicArmor = stats.dynamicArmor.filter(
      (item) => (Number(item.absorb) || 0) || (Number(item.deflect) || 0));
    if (dynamicArmor.length) {
      const notes = dynamicArmor.map((item) => {
        const source = localized(item.source) || "";
        const absorb = Number(item.absorb) || 0;
        const deflect = Number(item.deflect) || 0;
        return deflect
          ? format("enemyDynamicArmor", { source, absorb, deflect })
          : format("enemyDynamicArmorAbsorb", { source, absorb });
      });
      body.append(makeElement("p", "enemy-hp-breakdown", notes.join("；")));
    }

    const factsFor = (ids) => (Array.isArray(ids) ? ids : [])
      .map((id) => ENEMY_DATA.facts[id])
      .filter(Boolean);

    const abilitySection = makeElement("div", "enemy-fact-section");
    abilitySection.append(makeElement("h3", "detail-section-title", t("enemyAbilitiesTitle")));
    const abilities = factsFor(profile.abilities);
    if (!abilities.length) abilitySection.append(makeElement("p", "location-empty", t("enemyNoAbilities")));
    abilities.forEach((fact) => abilitySection.append(renderEnemyFact(fact, t("enemyAbilityKind"))));
    body.append(abilitySection);

    const traitSection = makeElement("div", "enemy-fact-section");
    traitSection.append(makeElement("h3", "detail-section-title", t("enemyTraitsTitle")));
    const traits = factsFor(profile.traits);
    if (!traits.length) traitSection.append(makeElement("p", "location-empty", t("enemyNoTraits")));
    traits.forEach((fact) => traitSection.append(renderEnemyFact(fact, t("enemyTraitKind"))));
    body.append(traitSection);

    body.append(makeElement("p", "enemy-source-note", t("enemySourceNote")));
  }

  function renderEnemyFact(fact, kindLabel) {
    const name = localized(fact.name);
    const desc = gameText(fact.desc);
    const row = makeElement("article", "enemy-fact");
    row.tabIndex = 0;
    row.setAttribute("role", "button");
    row.setAttribute("aria-expanded", "false");
    row.append(enemyIcon(fact.icon || "assets/icons/abilities/_placeholder.png", "enemy-fact-icon"));
    const copy = makeElement("div", "enemy-fact-copy");
    const head = makeElement("div", "enemy-fact-head");
    head.append(makeElement("strong", "enemy-fact-name", name));
    head.append(makeElement("span", "enemy-fact-kind", kindLabel));
    copy.append(head);
    if (desc) {
      const paragraph = makeElement("p", "enemy-fact-desc", desc);
      paragraph.title = desc;
      copy.append(paragraph);
    }
    row.append(copy);
    if (desc) {
      const toggle = () => {
        const open = row.classList.toggle("is-open");
        row.setAttribute("aria-expanded", String(open));
      };
      row.addEventListener("click", toggle);
      row.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          toggle();
        }
      });
    } else {
      row.classList.add("is-static");
    }
    return row;
  }

  // 难度滑条只在"正在看敌人"的时候出现：敌人气泡名单或单个敌人的详情框打开时。
  // 平时它不该占着右下角。
  function enemyContextActive() {
    const picked = state.selected;
    if (picked && (picked.type === "enemy" || picked.type === "enemyCluster" || picked.kind === "enemy")) return true;
    const pop = dom && dom.doorPopover;
    if (!pop || pop.hidden) return false;
    if (pop.classList.contains("cluster")) return true;
    return Boolean(pop.querySelector(".door-popover-enemy"));
  }

  // 难度条挂在右下角工具栏里，详情框默认的 max-height 会让它压到滑条上。
  // 这里按工具栏的实时位置把详情框上抬，永远留出 16px 间隙。
  function liftDetailPanelAboveToolbar() {
    const panel = dom && dom.panel;
    if (!panel) return;
    if (panel.hidden || window.matchMedia("(max-width: 900px)").matches) {
      panel.style.maxHeight = "";
      return;
    }
    const view = panel.closest(".location-view");
    const toolbar = document.querySelector(".location-quick-toolbar");
    if (!view || !toolbar) {
      panel.style.maxHeight = "";
      return;
    }
    const limit = Math.round(toolbar.getBoundingClientRect().top - panel.getBoundingClientRect().top - 16);
    panel.style.maxHeight = (limit > 240 ? limit : 240) + "px";
  }

  function syncEnemyDifficultyControl() {
    if (!dom || !dom.difficulty) return;
    const entry = state.current && state.current.kind === "map" ? state.current.entry : null;
    const hasEnemy = Boolean(entry && mapNodesOf(entry).some((node) => node.type === "enemy" || node.type === "enemyCluster"));
    const show = hasEnemy && enemyContextActive();
    dom.difficulty.hidden = !show;
    liftDetailPanelAboveToolbar();
    if (!show) return;

    const preset = enemyDifficultyPreset();
    if (dom.difficultyRange) {
      dom.difficultyRange.value = String(state.enemyDifficulty);
      dom.difficultyRange.setAttribute("aria-valuetext", localized(preset.name));
    }
    if (dom.difficultyName) dom.difficultyName.textContent = localized(preset.name);
    if (dom.difficultyLabel) dom.difficultyLabel.textContent = t("enemyDifficultyPreview");
    if (dom.difficultyHint) dom.difficultyHint.textContent = t("enemyDifficultyHint");
    if (dom.difficultyMods) {
      const { cr } = currentAreaChallenge();
      const crScaling = Number(ENEMY_DATA.meta && ENEMY_DATA.meta.crScaling) || 15;
      const crFactor = Math.max(0, Math.min(cr / crScaling, 1));
      const scaling = preset.ignoreCrScaling ? 1 : crFactor;
      const attr = preset.npcAttributes < 0 ? preset.npcAttributes : preset.npcAttributes * scaling;
      const dodge = preset.enemyDodge < 0 ? preset.enemyDodge : Math.trunc(preset.enemyDodge * scaling);
      const hp = preset.enemyHitPoints;
      dom.difficultyMods.textContent = (!attr && !dodge && !hp)
        ? t("enemyDifficultyModsNone")
        : format("enemyDifficultyMods", {
          attr: enemyPercent(attr),
          hp: enemyPercent(hp),
          dodge: enemyPercent(dodge),
        });
    }
  }

  function setEnemyDifficulty(value) {
    const next = Math.max(0, Math.min(7, Number(value) || 0));
    if (next === state.enemyDifficulty) return;
    state.enemyDifficulty = next;
    try {
      localStorage.setItem("koronus.enemyDifficulty", String(next));
    } catch (error) {
      // private mode / disabled storage is fine
    }
    syncEnemyDifficultyControl();
    if (state.selected && state.selected.unitGuid && dom && dom.detailBody) {
      const scroll = dom.detailBody.scrollTop;
      renderDetail();
      dom.detailBody.scrollTop = scroll;
    }
  }

  // The label pair used wherever a difficulty is written out as text, so the
  // title and the tier never get confused for one another.
  function difficultyFacts(raw) {
    if (!raw) return [];
    const facts = [difficultyTitle(raw)];
    const roman = difficultyRoman(raw);
    if (roman) facts.push(format("difficultyTier", { roman }));
    return facts;
  }

  function localized(value) {
    if (typeof value === "string") return value.trim();
    if (!value || typeof value !== "object") return "";
    const zh = typeof value.zh === "string" ? value.zh.trim() : "";
    const en = typeof value.en === "string" ? value.en.trim() : "";
    // 中英对照：短名直接并列，长段对话只显示主语言，避免整段翻倍。
    if (state.bilingual) {
      if (zh && en && zh !== en && zh.length + en.length <= 96) return `${zh} · ${en}`;
      if (zh) return zh;
      if (en) return en;
    }
    const primary = value[state.language];
    const alternate = value[state.language === "zh" ? "en" : "zh"];
    if (typeof primary === "string" && primary.trim()) return primary.trim();
    if (typeof alternate === "string" && alternate.trim()) return alternate.trim();
    return "";
  }

  // Rogue Trader uses two distinct characteristic scales: the raw value (41)
  // and its bonus (floor(value / 10), so 41 -> 4).  Equipment text marks the
  // latter with an empty Encyclopedia:Bonus tag before/after the attribute
  // name, or with `{unit_stat|...|bonus}`.  Leaving those tags to the generic
  // markup stripper silently turns "Willpower bonus" into plain "Willpower",
  // i.e. an attribute *value*; resolve the marker explicitly instead.
  const ATTRIBUTE_STAT_KEYS = new Set([
    "WarhammerWeaponSkill", "WarhammerBallisticSkill", "WarhammerStrength",
    "WarhammerToughness", "WarhammerAgility", "WarhammerIntelligence",
    "WarhammerPerception", "WarhammerWillpower", "WarhammerFellowship",
    "Characteristic",
  ]);
  const UNIT_STAT_LABELS = {
    WarhammerWeaponSkill: { zh: "武器技能", en: "Weapon Skill" },
    WarhammerBallisticSkill: { zh: "弹道技能", en: "Ballistic Skill" },
    WarhammerStrength: { zh: "力量", en: "Strength" },
    WarhammerToughness: { zh: "坚韧", en: "Toughness" },
    WarhammerAgility: { zh: "敏捷", en: "Agility" },
    WarhammerIntelligence: { zh: "智力", en: "Intelligence" },
    WarhammerPerception: { zh: "感知", en: "Perception" },
    WarhammerWillpower: { zh: "意志", en: "Willpower" },
    WarhammerFellowship: { zh: "社交", en: "Fellowship" },
    Resolve: { zh: "决心", en: "Resolve" },
    PsyRating: { zh: "灵能等级", en: "Psy Rating" },
    Level: { zh: "等级", en: "Level" },
  };

  function plainGlossLabel(label) {
    return String(label || "").replace(/<\/?[^>]+>/g, "").trim();
  }

  function bonusSuffix() {
    return state.language === "en" ? " bonus" : "加值";
  }

  function unitStatLabel(key, bonus) {
    const term = (window.KORONUS_GLOSSARY || {}).terms?.[key];
    const fallback = UNIT_STAT_LABELS[key];
    const name = term?.name
      ? localized(term.name)
      : (fallback ? (state.language === "en" ? fallback.en : fallback.zh) : key);
    return bonus ? name + bonusSuffix() : name;
  }

  function resolveGameVariables(value) {
    let text = String(value || "");
    // `{g|Encyclopedia:Bonus}{/g}` directly before an attribute link.
    text = text.replace(
      /\{g\|Encyclopedia:Bonus\}\{\/g\}(\{g\|Encyclopedia:([A-Za-z0-9_]+)\}([\s\S]*?)\{\/g\})/gi,
      (match, tag, key, label) =>
        ATTRIBUTE_STAT_KEYS.has(key)
          ? `{g|Encyclopedia:${key}}${plainGlossLabel(label)}${bonusSuffix()}{/g}`
          : match,
    );
    // `{g|Encyclopedia:Bonus}{/g}` directly after an attribute link.
    text = text.replace(
      /(\{g\|Encyclopedia:([A-Za-z0-9_]+)\}([\s\S]*?)\{\/g\})\{g\|Encyclopedia:Bonus\}\{\/g\}/gi,
      (match, tag, key, label) =>
        ATTRIBUTE_STAT_KEYS.has(key)
          ? `{g|Encyclopedia:${key}}${plainGlossLabel(label)}${bonusSuffix()}{/g}`
          : match,
    );
    // Literal "属性" / "characteristics" immediately before the marker.
    text = text.replace(/属性\{g\|Encyclopedia:Bonus\}\{\/g\}/gi, "属性" + bonusSuffix());
    text = text.replace(/characteristics\{g\|Encyclopedia:Bonus\}\{\/g\}/gi, "characteristics" + bonusSuffix());
    // Native unit-stat tokens: optional `bonus` picks the tens digit, without
    // it the token means the raw characteristic value.
    text = text.replace(
      /\{unit_stat\|([A-Za-z_]+)(?:\|([A-Za-z]+))?\}/gi,
      (match, key, kind) => unitStatLabel(key, String(kind || "").toLowerCase() === "bonus"),
    );
    // Item-use counters are per-item runtime values; static text uses X.
    return text.replace(/\{uip\|[^}]+\}/gi, "X");
  }

  function gameText(value) {
    return resolveGameVariables(localized(value))
      .replace(/\{[^}]*\}([\s\S]*?)\{\/[^}]*\}/g, "$1")
      .replace(/\{[^}]*\}/g, "")
      .replace(/<\/?[^>]+>/g, "")
      .replace(/^-\s+/gm, "• ")
      .replace(/[ \t]+\n/g, "\n")
      .trim();
  }

  // ---------- inline ability / glossary links + hover tooltip ----------
  const GLOSS = window.KORONUS_GLOSSARY || { abilities: {}, terms: {} };
  const GLOSS_LINK_RE = /\{g\|f:([0-9a-f]{32})\}([\s\S]*?)\{\/g\}|\{f:([0-9a-f]{32})\}([\s\S]*?)\{\/f\}|\{g\|Encyclopedia:([A-Za-z0-9_]+)\}([\s\S]*?)\{\/g\}/gi;

  function stripMarkup(text) {
    return String(text || "")
      .replace(/<\/?b>/gi, "")
      .replace(/<\/?indent[^>]*>/gi, "")
      .replace(/<\/?[^>]+>/g, "");
  }

  function glossEntry(kind, key) {
    return kind === "ability" ? (GLOSS.abilities[key] || null) : (GLOSS.terms[key] || null);
  }

  function appendRichText(container, raw) {
    const text = stripMarkup(resolveGameVariables(localized(raw)));
    let last = 0;
    GLOSS_LINK_RE.lastIndex = 0;
    let m;
    while ((m = GLOSS_LINK_RE.exec(text))) {
      if (m.index > last) container.append(document.createTextNode(text.slice(last, m.index)));
      let kind;
      let key;
      let label;
      if (m[1]) { kind = "ability"; key = m[1].toLowerCase(); label = m[2]; }
      else if (m[3]) { kind = "ability"; key = m[3].toLowerCase(); label = m[4]; }
      else { kind = "term"; key = m[5]; label = m[6]; }
      const entry = glossEntry(kind, key);
      const span = document.createElement("span");
      span.className = entry ? `cd-link cd-link-${kind}` : "cd-link cd-link-plain";
      span.dataset.kind = kind;
      span.dataset.key = key;
      span.textContent = stripMarkup(gameText(label));
      container.append(span);
      last = m.index + m[0].length;
    }
    if (last < text.length) container.append(document.createTextNode(text.slice(last)));
  }

  let glossTip = null;
  function ensureGlossTip() {
    if (glossTip) return glossTip;
    glossTip = document.createElement("div");
    glossTip.className = "gloss-tooltip";
    glossTip.hidden = true;
    document.body.append(glossTip);
    return glossTip;
  }

  function positionGlossTip(tip, anchor) {
    const rect = anchor.getBoundingClientRect();
    const width = tip.offsetWidth || 300;
    const height = tip.offsetHeight || 160;
    let left = rect.left + window.scrollX;
    let top = rect.bottom + window.scrollY + 8;
    const viewRight = window.scrollX + document.documentElement.clientWidth - 8;
    const viewBottom = window.scrollY + document.documentElement.clientHeight - 8;
    if (left + width > viewRight) left = rect.right + window.scrollX - width;
    if (top + height > viewBottom) top = rect.top + window.scrollY - height - 8;
    tip.style.left = `${Math.max(8, left)}px`;
    tip.style.top = `${Math.max(8, top)}px`;
  }

  function showGlossTip(span) {
    const entry = glossEntry(span.dataset.kind, span.dataset.key);
    if (!entry) return;
    const tip = ensureGlossTip();
    tip.replaceChildren();
    const head = document.createElement("div");
    head.className = "gloss-tip-head";
    if (entry.icon) {
      const img = document.createElement("img");
      img.src = entry.icon;
      img.className = "gloss-tip-icon";
      img.alt = "";
      head.append(img);
    }
    const name = document.createElement("strong");
    name.textContent = localized(entry.name) || span.textContent;
    head.append(name);
    tip.append(head);
    const desc = gameText(entry.description);
    if (desc) {
      const p = document.createElement("p");
      p.className = "gloss-tip-desc";
      p.textContent = desc;
      tip.append(p);
    }
    tip.hidden = false;
    positionGlossTip(tip, span);
  }

  function hideGlossTip() {
    if (glossTip) glossTip.hidden = true;
  }

  document.addEventListener("mouseover", (event) => {
    const link = event.target.closest(".cd-link");
    if (link) showGlossTip(link);
  });
  document.addEventListener("mouseout", (event) => {
    if (event.target.closest(".cd-link")) hideGlossTip();
  });
  window.addEventListener("scroll", hideGlossTip, true);

  const entityTextKeys = new WeakMap();

  function entityTextKey(entity) {
    if (!entity || typeof entity !== "object") return "";
    if (entityTextKeys.has(entity)) return entityTextKeys.get(entity);
    const id = String(entity.id || "");
    // 剧情补出的星系（莱卡德/科摩罗/虚空舰）名称与大地图剧情标签共用同一个键，
    // 否则首次进入星系视图会读 system 键，改名要等进出一张地图后才出现。
    const key = entity.storyId && findStory(entity.storyId)
      ? `story:${entity.storyId}:name`
      : `${findStory(id) ? "story" : findMap(id) ? "map" : findEntry("system", id) ? "system" : "node"}:${id}:name`;
    entityTextKeys.set(entity, key);
    return key;
  }

  function entityName(entity, fallbackKey) {
    if (!entity) return t(fallbackKey);
    if (entity.storyId) {
      const story = findStory(entity.storyId);
      if (story) {
        const official = localized(story.name) || t(fallbackKey);
        return window.KoronusText?.label(`story:${story.id}:name`, state.language, official) || official;
      }
    }
    if (Number.isInteger(entity.variantIndex)) return variantName(entity);
    // 通往某张地图的传送点/门：名字就是那张地图的名字，目标改名后这里自动跟着改。
    if ((entity.type === "entrance" || entity.type === "start") && entity.targetMapId && !localized(entity.name)) {
      const targetMap = findMap(entity.targetMapId);
      if (targetMap) return variantName(targetMap);
    }
    // A sub-area door has no localized name of its own; the AreaPart's internal
    // name (JailPlanetoid_Indoor, ReavingTempestSpire_Maze, ...) is the only
    // thing that tells two doors on the same map apart, so print it as-is
    // rather than a row of identical "未命名" entries.
    if (entity.type === "door") {
      const part = typeof entity.targetPartName === "string" ? entity.targetPartName.trim() : "";
      const area = localized(entity.name);
      if (part && area) return `${area} · ${part}`;
      if (part) return part;
    }
    const official = bindPortalName(localized(entity.name) || t(fallbackKey));
    return window.KoronusText?.label(entityTextKey(entity), state.language, official) || official;
  }

  // 数据里有“前往XX的传送门”这种手写标签，XX 是地图名。地图改名后按新名字重算，
  // 让门名始终跟着目标地图走（没有结构化 targetMapId 的情况靠名字反查）。
  function bindPortalName(text) {
    if (!text) return text;
    const maps = dataset()?.maps || [];
    const zh = /^前往(.+)的传送门$/.exec(text);
    if (zh) {
      const inner = zh[1];
      const target = maps.find((map) => {
        const official = localized(map.name) || localized(map.entryLabel) || "";
        return official === inner;
      });
      return target ? `前往${variantName(target)}的传送门` : text;
    }
    const en = /^Portal to (.+)$/.exec(text);
    if (en) {
      const inner = en[1];
      const target = maps.find((map) => {
        const official = localized(map.name) || localized(map.entryLabel) || "";
        return official === inner;
      });
      return target ? `Portal to ${variantName(target)}` : text;
    }
    return text;
  }

  function landingLinks(node) {
    if (!node) return [];
    const candidates = [];
    for (const group of [node.landings, node.docks]) {
      if (Array.isArray(group)) candidates.push(...group);
    }
    if (node.mapId !== undefined && node.mapId !== null && node.mapId !== "") {
      candidates.push({ mapId: node.mapId, name: node.name });
    }
    const seen = new Set();
    return candidates.filter((link) => {
      if (!link || seen.has(link.mapId) || !findMap(link.mapId)) return false;
      seen.add(link.mapId);
      return true;
    });
  }

  // Landing maps are bound to planet nodes only by native blueprint reference:
  // the game's own enter chain (planet -> PointOfInterest -> dialog/cutscene ->
  // TeleportParty -> BlueprintAreaEnterPoint -> BlueprintArea), the star object's
  // `m_ConnectedAreas` declaration, and scene-placed area enters. Name matching
  // was removed on purpose: it bound 牢笼 to Zarkov by string similarity alone
  // and produced cross-system false links.
  function nodeChoices(node) {
    if (!node || !state.current) return [];
    const sublocations = Array.isArray(node.sublocations) ? node.sublocations : [];
    const groupedMapIds = new Set(sublocations.flatMap((item) => Array.isArray(item.mapIds) ? item.mapIds : []));
    const choices = sublocations.map((sublocation) => ({
      sublocationId: sublocation.id,
      name: sublocation.name,
      parentKind: state.current.kind,
      parentId: state.current.id,
      nodeId: node.id,
    }));
    for (const link of landingLinks(node)) {
      if (!groupedMapIds.has(link.mapId)) choices.push({ ...link, parentKind: state.current.kind, parentId: state.current.id, nodeId: node.id });
    }
    return choices;
  }

  function itemTextKey(item) {
    if (!item) return "";
    return `item:${item.uuid || item.id || item.name?.en || item.name?.zh || localized(item.name)}:name`;
  }

  function dlcLabel(item) {
    if (item?.dlc !== true) return "";
    return Number.isInteger(item.dlcNumber) ? `${t("dlc")}${item.dlcNumber}` : t("dlc");
  }

  function itemName(item) {
    if (!item) return t("unknownItem");
    const official = localized(item.name) || t("unknownItem");
    return window.KoronusText?.label(itemTextKey(item), state.language, official) || official;
  }

  function currentMapKey() {
    return state.current ? `${state.current.kind}:${state.current.id}` : "";
  }

  function nodeRecordKey(node) {
    return node ? `node:${currentMapKey()}:${node.id}` : "";
  }

  function updateFavoriteButton(button, key, mapMode = false) {
    if (!button || !key) return;
    const active = Boolean(window.KoronusFavorites?.has(key));
    button.textContent = mapMode ? (active ? "★" : "☆") : t(active ? "removeFavorite" : "addFavorite");
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
    button.title = mapMode ? t("favoriteMap") : button.textContent;
  }

  function openAnnotation(key, name, anchorX, anchorY) {
    if (!key) return;
    window.KoronusAnnotations?.openFor(`${key}:notes`, name, anchorX, anchorY);
  }

  function setLocationMarkerMode(value) {
    const active = Boolean(value);
    if (active) window.KoronusText?.setEnabled(false);
    state.arrowDraft = null;
    closeMapContextMenu();
    window.KoronusAnnotations?.setMode(active ? "marker" : "off");
    if (dom) renderHeader();
    requestDraw();
    if (active) showToast(t("markerHint"));
  }

  function markerPoint(normalizedX, normalizedY) {
    return {
      x: state.offsetX + normalizedX * state.imageWidth * state.scale,
      y: state.offsetY + normalizedY * state.imageHeight * state.scale,
    };
  }

  function addLocationMarker(x, y, kind) {
    const imageX = (x - state.offsetX) / state.scale;
    const imageY = (y - state.offsetY) / state.scale;
    const normalizedX = imageX / Math.max(1, state.imageWidth);
    const normalizedY = imageY / Math.max(1, state.imageHeight);
    if (normalizedX < 0 || normalizedX > 1 || normalizedY < 0 || normalizedY > 1) return;
    window.KoronusAnnotations?.addMarker(currentMapKey(), x, y, normalizedX, normalizedY, kind);
  }

  function normalizedFromScreen(x, y) {
    return {
      x: (x - state.offsetX) / state.scale / Math.max(1, state.imageWidth),
      y: (y - state.offsetY) / state.scale / Math.max(1, state.imageHeight),
    };
  }

  // Arrow endpoints snap to an existing custom marker or native point when the
  // pointer lands on it, otherwise they stay on the empty ground under the
  // cursor. Both store normalized image coordinates, so the arrow survives
  // zoom, pan and window resize.
  function snappedArrowPoint(point) {
    const marker = window.KoronusAnnotations?.hitMarker?.(currentMapKey(), point.x, point.y);
    if (marker) {
      const screen = markerPoint(marker.normalizedX, marker.normalizedY);
      return {
        x: screen.x,
        y: screen.y,
        normalizedX: marker.normalizedX,
        normalizedY: marker.normalizedY,
        snapped: true,
      };
    }
    const node = hitTest(point);
    if (node) {
      const screen = node.type === "enemyCluster" && node.group?.point
        ? node.group.point
        : pinPoint(node);
      const normalized = normalizedFromScreen(screen.x, screen.y);
      if (normalized.x >= 0 && normalized.x <= 1 && normalized.y >= 0 && normalized.y <= 1) {
        return {
          x: screen.x,
          y: screen.y,
          normalizedX: normalized.x,
          normalizedY: normalized.y,
          snapped: true,
        };
      }
    }
    const normalized = normalizedFromScreen(point.x, point.y);
    return {
      x: point.x,
      y: point.y,
      normalizedX: clamp(normalized.x, 0, 1),
      normalizedY: clamp(normalized.y, 0, 1),
      snapped: false,
    };
  }

  function drawArrowDraft(ctx) {
    const draft = state.arrowDraft;
    if (!draft || !draft.moved) return;
    const from = draft.start;
    const to = draft.current;
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const length = Math.hypot(dx, dy);
    if (length < 2) return;
    const angle = Math.atan2(dy, dx);
    const head = Math.min(13, Math.max(7, length * 0.16));
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.setLineDash([6, 4]);
    ctx.strokeStyle = draft.start.snapped ? "#9fe8d0" : "#ecd49b";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(to.x, to.y);
    ctx.lineTo(to.x - head * Math.cos(angle - Math.PI / 7), to.y - head * Math.sin(angle - Math.PI / 7));
    ctx.lineTo(to.x - head * Math.cos(angle + Math.PI / 7), to.y - head * Math.sin(angle + Math.PI / 7));
    ctx.closePath();
    ctx.fillStyle = to.snapped ? "#b8f0d8" : "#f2dca8";
    ctx.fill();
    ctx.restore();
  }

  // ---- right-click placement menu --------------------------------------
  // The five categories are the same five checkboxes the sidebar filters by,
  // so a hand-placed marker is the same object type as an extracted point.
  const PLACEMENT_KINDS = ["equipment", "misc", "npc", "enemy", "hint"];

  function placementLabel(kind) {
    return t(`kind_${kind}`) || kind;
  }

  function closeMapContextMenu() {
    if (dom.contextMenu) {
      dom.contextMenu.hidden = true;
      dom.contextMenu.replaceChildren();
    }
    state.contextPoint = null;
  }

  function mapContextTargetLabel(target) {
    if (!target) return "";
    if (target.type === "marker") {
      return localized(target.marker && target.marker.title) || (state.language === "zh" ? "地图标识" : "Map marker");
    }
    if (target.type === "arrow") {
      return state.language === "zh" ? "手绘箭头" : "Hand-drawn arrow";
    }
    if (target.type === "trophy") {
      const pin = target.pin || {};
      const item = ((window.RT_ACHIEVEMENTS && window.RT_ACHIEVEMENTS.items) || []).find((x) => x && x.num === pin.num);
      const name = state.language === "en" ? (item && item.nameEn) || "" : (item && item.name) || "";
      return `#${pin.num}${name ? `「${name}」` : ""}`;
    }
    if (target.type === "achievement-restore") {
      return state.language === "zh"
        ? `本图已隐藏的成就（${target.count || 0}）`
        : `Hidden achievements (${target.count || 0})`;
    }
    const node = target.node;
    if (node && node.type === "enemyCluster") {
      const count = Array.isArray(node.nodes) ? node.nodes.length : 0;
      return state.language === "zh" ? `这一组敌人（${count}）` : `Enemy group (${count})`;
    }
    return node ? entityName(node, "unknownName") : (state.language === "zh" ? "这个点位" : "This point");
  }

  function deleteMapContextTarget(target) {
    if (!target) return;
    if (target.type === "trophy") {
      const pin = target.pin;
      if (!pin) return;
      const hiddenMapId = state.current && state.current.entry ? state.current.entry.id : "";
      const removed = window.KoronusAchievementTrophies?.hidePin?.(hiddenMapId, pin);
      if (!removed) {
        showToast("删除本图成就失败");
        return;
      }
      window.KoronusAchievementTrophies?.close?.();
      state.hoveredTrophy = null;
      state.selectedTrophyNum = null;
      showToast(`已从本图删除成就 ${pin.num}（不影响其他地图）`);
      requestDraw();
      return;
    }
    if (target.type === "achievement-restore") {
      const hiddenMapId = state.current && state.current.entry ? state.current.entry.id : "";
      const restored = window.KoronusAchievementTrophies?.restoreHidden?.(hiddenMapId) || 0;
      state.hoveredTrophy = null;
      state.selectedTrophyNum = null;
      showToast(restored ? `已恢复本图隐藏的 ${restored} 个成就` : "本图没有已隐藏的成就");
      requestDraw();
      return;
    }
    if (target.type === "arrow") {
      const arrow = target.arrow;
      if (!arrow) return;
      const removed = window.KoronusAnnotations?.deleteArrow?.(
        arrow.mapKey || currentMapKey(),
        arrow.id,
      );
      if (!removed) {
        showToast(t("deletePointFailed"));
        return;
      }
      showToast(state.language === "zh" ? "已删除 1 条箭头" : "Deleted 1 arrow");
      requestDraw();
      return;
    }
    if (target.type === "marker") {
      const marker = target.marker;
      if (!marker) return;
      const removed = window.KoronusAnnotations?.deleteMarkerById?.(
        marker.mapKey || currentMapKey(),
        marker.id,
      );
      if (!removed) {
        showToast(t("deletePointFailed"));
        return;
      }
      if (state.selected && String(state.selected.id) === String(marker.id)) closeDetail();
      showToast(t("deletedPoints").replace("{count}", "1"));
      requestDraw();
      return;
    }
    const ids = (Array.isArray(target.ids) ? target.ids : [target.node && target.node.id])
      .filter((id) => id != null)
      .map(String);
    if (!ids.length) {
      showToast(t("deletePointFailed"));
      return;
    }
    const removed = window.KoronusAnnotations?.hidePoints?.(currentMapKey(), ids) || 0;
    if (!removed) {
      showToast(t("deletePointFailed"));
      return;
    }
    if (state.selected && ids.some((id) => String(id) === String(state.selected.id))) closeDetail();
    bubbleCache = { key: "", mapKey: "", groups: [] };
    pinLayout.key = "";
    pinLayout.stamp = "";
    renderCacheList();
    renderNavigationList();
    showToast(t("deletedPoints").replace("{count}", String(removed)));
    requestDraw();
  }

  function openMapContextMenu(screenX, screenY, point, target = null) {
    if (!dom.contextMenu) return;
    state.contextPoint = point;
    const menu = dom.contextMenu;
    menu.replaceChildren();
    const label = mapContextTargetLabel(target);
    const targetKindLabel = target
      ? (target.type === "marker" ? (state.language === "zh" ? "标识" : "Marker")
        : target.type === "arrow" ? (state.language === "zh" ? "箭头" : "Arrow")
          : target.type === "trophy" || target.type === "achievement-restore"
            ? (state.language === "zh" ? "成就" : "Achievement")
            : (state.language === "zh" ? "点位" : "Point"))
      : "";
    const titleText = target
      ? `${targetKindLabel} · ${label}`
      : t("placeMarker");
    const title = makeElement("div", "map-context-title", titleText);
    menu.append(title);
    if (target) {
      // 右键命中任意已有标识/点位时，先给删除动作，不直接瞬间删除。
      if (target.type === "achievement-restore") {
        const restoreButton = makeElement(
          "button",
          "map-context-item",
          state.language === "zh" ? `恢复本图已隐藏的 ${target.count || 0} 个成就` : `Restore ${target.count || 0} hidden achievements on this map`,
        );
        restoreButton.type = "button";
        restoreButton.dataset.action = "restore-achievements";
        restoreButton.addEventListener("click", () => {
          closeMapContextMenu();
          deleteMapContextTarget(target);
        });
        menu.append(restoreButton);
      } else {
        const deleteLabel = target.type === "arrow"
          ? (state.language === "zh" ? "删除这条箭头" : "Delete this arrow")
          : target.type === "trophy"
            ? (state.language === "zh" ? `从本图删除成就 ${label}` : `Delete achievement ${label} from this map`)
            : (state.language === "zh" ? `删除「${label}」` : `Delete "${label}"`);
        const deleteButton = makeElement(
          "button",
          "map-context-item map-context-item--danger",
          deleteLabel,
        );
        deleteButton.type = "button";
        deleteButton.dataset.action = target.type === "trophy" ? "delete-achievement" : "delete-point";
        deleteButton.title = target.type === "arrow"
          ? (state.language === "zh" ? "从当前地图移除这条手绘箭头" : "Remove this hand-drawn arrow from the current map")
          : target.type === "trophy"
            ? (state.language === "zh" ? "仅从当前地图移除，不影响其他地图的同名成就" : "Removes it from this map only; other maps are unaffected")
            : (state.language === "zh" ? "从当前地图隐藏此点位" : "Hide this point from the current map");
        deleteButton.addEventListener("click", () => {
          closeMapContextMenu();
          deleteMapContextTarget(target);
        });
        menu.append(deleteButton);
      }
    } else {
      for (const kind of PLACEMENT_KINDS) {
        const button = makeElement("button", `map-context-item map-context-item--${kind}`, placementLabel(kind));
        button.type = "button";
        button.dataset.kind = kind;
        button.addEventListener("click", () => {
          const placement = state.contextPoint;
          closeMapContextMenu();
          if (placement) addLocationMarker(placement.x, placement.y, kind);
        });
        menu.append(button);
      }
    }
    menu.hidden = false;
    // Keep the menu inside the viewport; it is positioned in page pixels.
    const rect = menu.getBoundingClientRect();
    const left = Math.min(screenX, window.innerWidth - rect.width - 8);
    const top = Math.min(screenY, window.innerHeight - rect.height - 8);
    menu.style.left = `${Math.max(8, left)}px`;
    menu.style.top = `${Math.max(8, top)}px`;
  }

  // ---- door popover ----------------------------------------------------
  // Areas that have no page of their own (Mutants' Lair, the sewers behind
  // the Jae quest exit, the Upper Decks part ...) keep their loot and their
  // enemies behind this panel instead of on a separate map image.
  function closeDoorPopover() {
    if (dom.doorPopover) dom.doorPopover.hidden = true;
    state.doorNode = null;
    if (typeof syncEnemyDifficultyControl === "function") syncEnemyDifficultyControl();
  }

  function itemChip(item) {
    const chip = makeElement("button", "door-popover-item");
    chip.type = "button";
    const equipment = isEquipment(item);
    if (equipment) chip.classList.add("equipment");
    if (isConsumable(item)) chip.classList.add("consumable");
    chip.append(makeElement("span", "door-popover-item-name", itemName(item), itemTextKey(item), itemName(item)));
    const ship = shipDisplayLabel(item);
    const slot = ship || slotType(item);
    if (slot) chip.append(makeElement("span", "door-popover-item-slot", slot));
    const quantity = Number(item && item.quantity);
    if (Number.isFinite(quantity) && quantity > 1) {
      chip.append(makeElement("span", "door-popover-item-qty", `×${quantity}`));
    }
    chip.addEventListener("click", () => openEquipment(item, state.doorNode));
    return chip;
  }

  // One enemy row: name on the left, tier/HP on the right.  Shared by the door
  // popover and the bubble roster so both read identically.  The carried
  // equipment is deliberately NOT counted here: a cluster roster is a "who is
  // standing there" list, and the whole group's drops are collected in the box
  // on the right instead of being repeated on every line.
  function enemyRow(node, onPick) {
    const row = makeElement(onPick ? "button" : "div",
      `door-popover-enemy${onPick ? " clickable" : ""}`);
    if (onPick) {
      row.type = "button";
      row.addEventListener("click", () => onPick(node));
    }
    row.append(makeElement("span", "door-popover-enemy-name",
      localized(node.name) || entityName(node, "unknownName")));
    const meta = [];
    meta.push(...difficultyFacts(node.difficulty));
    if (Number.isFinite(Number(node.maxHP))) meta.push(`${node.maxHP} HP`);
    if (node.summon) meta.push(t("enemySummonBadge"));
    if (meta.length) row.append(makeElement("span", "door-popover-enemy-meta", meta.join(" · ")));
    return row;
  }

  // Difficulty is an authored seven-step ladder (Swarm I … ChapterBoss VII), so
  // "strongest first" is a real ordering and not a guess.  Ties break on the
  // number of carried items: among equals, the one holding more loot is the one
  // worth walking to.  Unknown difficulties sink below every known one.
  function enemySortRank(node) {
    const tier = DIFFICULTY_ORDER.indexOf(node && node.difficulty);
    const drops = enemyLootDrops(node).length;
    return [tier < 0 ? -1 : tier, drops];
  }

  function sortEnemies(nodes) {
    return [...nodes].sort((a, b) => {
      const ra = enemySortRank(a);
      const rb = enemySortRank(b);
      return rb[0] - ra[0] || rb[1] - ra[1] || String(a.id).localeCompare(String(b.id));
    });
  }

  // Enemy natural weapons / boss-only weapons that the export lists under
  // `drops` but which are not actual loot. They stay in the raw data so enemy
  // loadouts remain auditable, but every drop list filters them out here.
  const HIDDEN_ENEMY_DROP_UUIDS = new Set([
    "4db84c69aaab452085c01a7963cefab5", // 灵质等离子炮 / Ectoplasma Cannon
    "9d3928fca2c1458da7cddd0b74abc8a2", // 热熔 12–19 能量 / Melta
    "a14f678608e944da81a03bec06e4cd9d", // 机械巨颚 / Engine Jaws
    "2e62cf9a1a0b4f43aa1322e158a220fa", // 利爪 / Claw
    "f42d0f87e9c04b24b2b201d1db36c0eb", // 利爪 / Claws
  ]);

  function enemyLootDrops(node) {
    const drops = node && Array.isArray(node.drops) ? node.drops : [];
    return drops.filter((item) => {
      const id = String(item?.uuid || item?.id || "").toLowerCase();
      return id && !HIDDEN_ENEMY_DROP_UUIDS.has(id);
    });
  }

  // Every distinct item carried by anyone in this group.  Deduplicated by item,
  // because the same armour usually sits on several spawners; the carrier count
  // is printed next to the chip rather than hiding the repeats.
  function clusterDrops(nodes) {
    const seen = new Map();
    for (const node of nodes || []) {
      for (const item of enemyLootDrops(node)) {
        const key = itemKey(item);
        if (!key) continue;
        const row = seen.get(key);
        if (row) row.carriers += 1;
        else seen.set(key, { item, carriers: 1 });
      }
    }
    // Equipment outranks misc first; inside each category, the item carried by
    // the fewest enemies comes first. A named item on one enemy (1 carrier)
    // therefore sits above common gear carried by ten, even when its rarity is
    // not the game's "Unique" tier.
    return [...seen.values()].sort((a, b) =>
      (Number(isEquipment(b.item)) - Number(isEquipment(a.item)))
      || (a.carriers - b.carriers)
      || itemName(a.item).localeCompare(itemName(b.item)));
  }

  // A bubble on the map is a group of authored enemies standing together.  The
  // roster reuses the door popover so there is one panel to learn.  The left
  // column is the roster (strongest first, then best-laden), the right column is
  // one box holding everything the group drops -- the items are inline links, so
  // a click opens that item's card without leaving the panel.
  function openEnemyClusterPopover(cluster, anchor) {
    if (!dom.doorPopover || !cluster) return;
    state.doorNode = null;
    const label = cluster.label || t("enemyGroupOther");
    if (dom.doorPopoverEyebrow) dom.doorPopoverEyebrow.textContent = t("clusterEyebrow");
    if (dom.doorPopoverTitle) dom.doorPopoverTitle.textContent = label;
    const nodes = sortEnemies(cluster.nodes || []);
    const drops = clusterDrops(nodes);
    if (dom.doorPopoverSub) {
      const parts = [];
      parts.push(cluster.waveTotal && cluster.waveTotal > nodes.length
        ? format("enemyClusterPartial", { here: nodes.length, total: cluster.waveTotal })
        : format("enemyGroupCount", { n: nodes.length }));
      if (drops.length) parts.push(format("clusterDropTotal", { n: drops.length }));
      dom.doorPopoverSub.textContent = parts.join(" · ");
    }
    if (dom.doorPopoverNote) {
      dom.doorPopoverNote.textContent = "";
      dom.doorPopoverNote.hidden = true;
    }
    dom.doorPopover.classList.add("cluster");
    const body = dom.doorPopoverBody;
    if (body) {
      body.replaceChildren();
      const columns = makeElement("div", "door-popover-columns");
      const list = makeElement("div", "door-popover-group door-popover-roster");
      for (const node of nodes) {
        list.append(enemyRow(node, (picked) => {
          closeDoorPopover();
          selectNode(picked);
        }));
      }
      columns.append(list);
      if (drops.length) {
        const panel = makeElement("aside", "door-popover-drops");
        panel.append(makeElement("div", "door-popover-drops-title", t("clusterDropsTitle")));
        const group = makeElement("div", "door-popover-drops-list");
        for (const row of drops) {
          const chip = makeElement("button",
            `door-popover-drop${isEquipment(row.item) ? " equipment" : ""}`);
          chip.type = "button";
          chip.append(makeElement("span", "door-popover-drop-name",
            itemName(row.item), itemTextKey(row.item), itemName(row.item)));
          if (row.carriers > 1) {
            chip.append(makeElement("span", "door-popover-drop-count", `×${row.carriers}`));
          }
          chip.addEventListener("click", () => openEquipment(row.item, state.doorNode));
          group.append(chip);
        }
        panel.append(group);
        columns.append(panel);
      }
      body.append(columns);
    }
    placePopover(anchor);
  }

  function placePopover(anchor) {
    dom.doorPopover.hidden = false;
    if (!anchor) return;
    const anchorX = Number.isFinite(anchor.clientX) ? anchor.clientX : anchor.left || 0;
    const anchorY = Number.isFinite(anchor.clientY) ? anchor.clientY : anchor.top || 0;
    const rect = dom.doorPopover.getBoundingClientRect();
    const left = Math.min(anchorX + 12, window.innerWidth - rect.width - 12);
    // 右下角常驻工具栏（含难度滑条）不能被气泡压住：把可用的下边界抬到工具栏上沿。
    const toolbar = document.querySelector(".location-quick-toolbar");
    const floor = (toolbar ? toolbar.getBoundingClientRect().top : window.innerHeight) - 10;
    const fitsBelow = anchorY + 12 + rect.height <= floor;
    const top = fitsBelow
      ? anchorY + 12
      : Math.max(12, Math.min(anchorY - rect.height - 12, floor - rect.height));
    dom.doorPopover.style.left = `${Math.max(12, left)}px`;
    dom.doorPopover.style.top = `${Math.max(12, top)}px`;
    // 内容已经就位，这时候才知道这个框里有没有敌人 → 决定难度滑条出不出来。
    if (typeof syncEnemyDifficultyControl === "function") syncEnemyDifficultyControl();
  }

  // A door with exactly one extracted map is a transfer point, not a contents
  // panel: the room's loot, enemies and NPCs are already markers on that map.
  // Doors with several map variants (e.g. the Lord Captain's quarters) still
  // open the popover so the reader can choose which state to enter.
  function doorDirectMapId(node) {
    if (!node || node.type !== "door") return "";
    const mapIds = (Array.isArray(node.mapIds) ? node.mapIds : []).filter((mapId) => findMap(mapId));
    return mapIds.length === 1 ? mapIds[0] : "";
  }

  function openDoorPopover(node, anchor) {
    if (!dom.doorPopover || !node) return;
    state.doorNode = node;
    // A cluster panel is two columns wide; a door panel is not.
    dom.doorPopover.classList.remove("cluster");
    if (dom.doorPopoverEyebrow) dom.doorPopoverEyebrow.textContent = t("doorEyebrow");
    const name = entityName(node, "entranceTag");
    if (dom.doorPopoverTitle) dom.doorPopoverTitle.textContent = name;
    const loot = Array.isArray(node.loot) ? node.loot : [];
    const enemies = Array.isArray(node.enemies) ? node.enemies : [];
    const npcs = Array.isArray(node.npcs) ? node.npcs : [];
    const dropped = Array.isArray(node.dropped) ? node.dropped : [];
    const itemTotal = loot.reduce((sum, row) => sum + ((row && row.items) || []).length, 0);
    if (dom.doorPopoverSub) {
      const parts = [];
      if (itemTotal) parts.push(format("doorLootCount", { count: itemTotal }));
      if (enemies.length) parts.push(format("doorEnemyCount", { count: enemies.length }));
      if (npcs.length) parts.push(format("doorNpcCount", { count: npcs.length }));
      if (dropped.length) parts.push(format("doorDroppedCount", { count: dropped.length }));
      dom.doorPopoverSub.textContent = parts.join(" · ") || t("doorEmpty");
    }
    // The popover is the only place this interior's content is visible, so say
    // so plainly instead of letting the reader wonder why there is no map.
    const hasLinkedMap = (Array.isArray(node.mapIds) ? node.mapIds : [])
      .some((mapId) => findMap(mapId));
    if (dom.doorPopoverNote) {
      dom.doorPopoverNote.textContent = !hasLinkedMap && (loot.length || enemies.length || npcs.length)
        ? t("doorInteriorNote") : "";
      dom.doorPopoverNote.hidden = !dom.doorPopoverNote.textContent;
    }
    const body = dom.doorPopoverBody;
    if (body) {
      body.replaceChildren();
      const mapLinks = (Array.isArray(node.mapIds) ? node.mapIds : [])
        .map((mapId) => findMap(mapId))
        .filter(Boolean);
      if (mapLinks.length) {
        body.append(makeElement("div", "door-popover-section", t("enterMap")));
        const group = makeElement("div", "door-popover-group");
        for (const map of mapLinks) {
          const button = makeElement("button", "door-popover-drop");
          button.type = "button";
          button.append(makeElement("span", "door-popover-drop-name", variantName(map)));
          button.addEventListener("click", () => {
            dom.doorPopover.hidden = true;
            open({ kind: "map", id: map.id });
          });
          group.append(button);
        }
        body.append(group);
      }
      if (loot.length) {
        const title = makeElement("div", "door-popover-section", t("doorLootTitle"));
        body.append(title);
        // One block per container, separated by a rule. Each container is its
        // own find in the game world (its own pathId/world position), so pooling
        // every item into one wrap-flex pile loses which item sits where.
        // Containers that hold equipment come first: they are what the player
        // actually walks over for.
        const rows = loot
          .filter((row) => row && Array.isArray(row.items) && row.items.length)
          .map((row, index) => ({ row, index, equipment: row.items.filter(isEquipment).length }))
          .sort((a, b) => (b.equipment - a.equipment) || (a.index - b.index));
        rows.forEach((entry, position) => {
          const block = makeElement("div", "door-popover-storage");
          if (entry.equipment) block.classList.add("has-equipment");
          const head = makeElement("div", "door-popover-storage-head");
          head.append(makeElement("span", "door-popover-storage-name",
            format("doorStorageIndex", { n: position + 1 })));
          if (entry.equipment) {
            head.append(makeElement("span", "door-popover-storage-tag",
              format("doorStorageEquipment", { n: entry.equipment })));
          }
          block.append(head);
          const group = makeElement("div", "door-popover-group");
          for (const item of entry.row.items) group.append(itemChip(item));
          block.append(group);
          body.append(block);
        });
      }
      if (enemies.length) {
        body.append(makeElement("div", "door-popover-section", t("doorEnemyTitle")));
        // Arena sub-areas spawn in authored rounds; group them the same way the
        // sidebar does so the popover does not read as one flat crowd.
        for (const wave of groupEnemies(enemies)) {
          if (wave.label) {
            const head = makeElement("div", "door-popover-wave");
            head.append(makeElement("span", "door-popover-wave-name", wave.label));
            head.append(makeElement("span", "door-popover-wave-count",
              format("enemyGroupCount", { n: wave.nodes.length })));
            body.append(head);
          }
          const list = makeElement("div", "door-popover-group");
          // Strongest first so a chapter boss at the end of a 70-unit interior
          // is not buried below rows of swarm adds.
          for (const enemy of sortEnemies(wave.nodes)) {
            const entry = makeElement("div", "door-popover-enemy");
            entry.append(makeElement("span", "door-popover-enemy-name", localized(enemy.name) || entityName(enemy, "unknownName")));
            const meta = [];
            meta.push(...difficultyFacts(enemy.difficulty));
            if (Number.isFinite(Number(enemy.maxHP))) meta.push(`${enemy.maxHP} HP`);
            const visibleDrops = enemyLootDrops(enemy);
    if (visibleDrops.length) meta.push(format("doorDropCount", { count: visibleDrops.length }));
            if (meta.length) entry.append(makeElement("span", "door-popover-enemy-meta", meta.join(" · ")));
            list.append(entry);
          }
          body.append(list);
        }
      }
      if (npcs.length) {
        body.append(makeElement("div", "door-popover-section", t("doorNpcTitle")));
        const list = makeElement("div", "door-popover-group");
        for (const npc of npcs) {
          const entry = makeElement("div", "door-popover-enemy");
          entry.append(makeElement("span", "door-popover-enemy-name",
            localized(npc.name) || entityName(npc, "unknownName")));
          entry.append(makeElement("span", "door-popover-enemy-meta", t("npcTag")));
          list.append(entry);
        }
        body.append(list);
      }
      if (dropped.length) {
        body.append(makeElement("div", "door-popover-section", t("doorDroppedTitle")));
        const note = makeElement("div", "door-popover-note");
        // The extractor records WHY a container yields nothing, keyed by the
        // container's internal pathId.  Naming pathIds and repeating the English
        // reason verbatim is unreadable, so collapse to one localized line per
        // cause with a count.
        const causes = new Map();
        for (const row of dropped) {
          const reason = typeof row === "string" ? row : row && (row.reason || row.name);
          if (!reason) continue;
          const text = String(reason);
          const key = text.includes("no loot table") ? "dropEmptyNoTable"
            : text.includes("deleted") ? "dropEmptyDeleted"
            : text.includes("no items") ? "dropEmptyNoItems"
            : "dropEmptyOther";
          causes.set(key, (causes.get(key) || 0) + 1);
        }
        for (const [key, count] of causes) {
          note.append(makeElement("div", "", format(key, { count })));
        }
        body.append(note);
      }
      if (!body.childElementCount) body.append(makeElement("div", "door-popover-note", t("doorEmpty")));
    }
    dom.doorPopover.hidden = false;
    if (anchor) {
      const anchorX = Number.isFinite(anchor.clientX) ? anchor.clientX : anchor.left || 0;
      const anchorY = Number.isFinite(anchor.clientY) ? anchor.clientY : anchor.top || 0;
      const rect = dom.doorPopover.getBoundingClientRect();
      const left = Math.min(anchorX + 12, window.innerWidth - rect.width - 12);
      const top = Math.min(anchorY + 12, window.innerHeight - rect.height - 12);
      dom.doorPopover.style.left = `${Math.max(12, left)}px`;
      dom.doorPopover.style.top = `${Math.max(12, top)}px`;
    }
  }

  function cargoPercentage(item) {
    const raw = item && (item.cargoVolumePercent ?? item.cargoPercentage ?? item.cargoPercent ?? item.percentage);
    if (raw === undefined || raw === null || raw === "") return "";
    if (typeof raw === "string" && raw.trim().endsWith("%")) return raw.trim();
    const value = Number(raw);
    return Number.isFinite(value) ? `${Number(value.toFixed(2))}%` : String(raw).trim();
  }

  function slotType(item) {
    return localized(item.equipmentType) || localized(item.typeName) || "";
  }

  // 货类叫法统一由 app.js 的映射给出（混沌→异端造物、Space* 四类→虚空…战利品）。
  function cargoDisplayName(cargoType) {
    const name = localized(cargoType);
    if (window.KoronusMap && window.KoronusMap.cargoName) return window.KoronusMap.cargoName(name);
    return name;
  }

  function cargoLabel(item) {
    const name = cargoDisplayName(item.cargoType);
    const percentage = cargoPercentage(item);
    if (!name) return percentage;
    return percentage ? `${name} ${percentage}` : name;
  }

  function itemNoteText(item) {
    if (!item) return "";
    return window.KoronusAnnotations?.noteText(`item:${itemKey(item)}:notes`) || "";
  }

  // 地图名备注：localStorage 即时 + 绑定项目文件后自动写回 text-overrides.js
  function getTitleNote(key) {
    const direct = window.KoronusText?.getMapTitleNote?.(key);
    if (direct) return direct;
    try {
      const raw = localStorage.getItem("koronus:map-title-notes");
      const stored = raw ? JSON.parse(raw) : null;
      if (stored && typeof stored[key] === "string" && stored[key].trim()) return stored[key];
    } catch {}
    const fromFile = window.KORONUS_MAP_TITLE_NOTES;
    return fromFile && typeof fromFile[key] === "string" ? fromFile[key] : "";
  }
  function bindTitleNote() {
    if (!dom || !dom.titleNote) return;
    dom.titleNote.addEventListener("input", () => {
      const key = dom.titleNote.dataset.noteKey;
      if (key) window.KoronusText?.setMapTitleNote?.(key, dom.titleNote.value);
    });
  }

  // ---- floating map note ------------------------------------------------
  // 地图备注浮层已移除，这里只留下存档键，让侧栏仍能显示早先写过的地图笔记。
  function mapNoteKeyForMapId(mapId) {
    return mapId === undefined || mapId === null ? "" : `map-note:map:${mapId}`;
  }


  function navNoteKey(item) {
    if (!item) return "";
    if (item.sublocation) return `node:${item.sublocation.id}`;
    if (item.map) return `map:${item.map.id}`;
    return "";
  }

  function navNoteText(item) {
    const key = navNoteKey(item);
    if (!key) return "";
    if (item && item.map) {
      const rich = htmlToNoteText(window.KoronusNotes?.get?.(mapNoteKeyForMapId(item.map.id)));
      if (rich) return rich;
    }
    return window.KoronusAnnotations?.noteText(`${key}:notes`) || "";
  }

  const CONSUMABLE_SLOT = /^(可用|医疗包|手雷|usable|medikit|grenade)$/i;
  // 舰船组件属于飞船货舱/模块，不是角色装备；它们常带“其他模块”槽位，
  // 旧逻辑只按槽位判断会把它们误标成装备并排到真装备前面。
  const SHIP_COMPONENT_CARGO = /舰船|ship\s*components?|voidship\s*components?/i;
  const cargoLabelCache = new Map();
  const equipmentSlotCache = new Map();

  function itemCargoLabel(item) {
    if (!item) return "";
    const direct = item.cargoType || {};
    const directLabel = String(direct.zh || direct.en || "").trim();
    if (directLabel) return directLabel;
    const id = String(item.uuid || item.id || "").toLowerCase();
    if (!id) return "";
    if (cargoLabelCache.has(id)) return cargoLabelCache.get(id);
    const detail = (window.KORONUS_ITEM_DETAILS || {}).items?.[id];
    const cargo = detail?.cargoType || {};
    const label = String(cargo.zh || cargo.en || "").trim();
    cargoLabelCache.set(id, label);
    return label;
  }

  function itemDetailRecord(item) {
    const id = String(item?.uuid || item?.id || "").toLowerCase();
    return id ? (window.KORONUS_ITEM_DETAILS || {}).items?.[id] || null : null;
  }

  function itemBlueprintType(item) {
    return String(item?.blueprintType || itemDetailRecord(item)?.blueprintType || "");
  }

  function itemHasDescription(item) {
    const desc = itemDetailRecord(item)?.description;
    if (typeof desc === "string") return Boolean(desc.trim());
    return Boolean(desc && (String(desc.zh || "").trim() || String(desc.en || "").trim()));
  }

  // 舰船条目在原生数据里统一叫“舰船组件”，但其中既有可安装的舰船装备，
  // 也有纯货物。通用 BlueprintItem / 可用物 / 无描述条目按货物处理；真正的
  // 舰船武器、装甲、Arsenal 等子类才按装备处理。
  function isShipItem(item) {
    return SHIP_COMPONENT_CARGO.test(itemCargoLabel(item));
  }

  function isShipCargo(item) {
    if (!isShipItem(item)) return false;
    const blueprint = itemBlueprintType(item).toLowerCase();
    if (/blueprintitemequipmentusable/.test(blueprint)) return true;
    if (/blueprintitem(?![a-z])/.test(blueprint)) return true;
    return !itemHasDescription(item);
  }

  function isShipEquipment(item) {
    return isShipItem(item) && !isShipCargo(item);
  }

  function shipDisplayLabel(item) {
    if (isShipCargo(item)) return state.language === "zh" ? "舰船组件（货物）" : "Ship Components (Cargo)";
    if (isShipEquipment(item)) return state.language === "zh" ? "舰船模块" : "Ship Module";
    return "";
  }

  // Native cache rows are often exported as bare rows (uuid + name only), so the
  // row itself says nothing about being gear. Fall back to the offline blueprint
  // details, which carry the real slot (武器 / 装甲 / 其他模块 …).
  function equipmentSlotLabel(item) {
    const direct = item.equipmentType || {};
    const directLabel = String(direct.zh || direct.en || "").trim();
    if (directLabel) return directLabel;
    const id = String(item.uuid || item.id || "").toLowerCase();
    if (!id) return "";
    if (equipmentSlotCache.has(id)) return equipmentSlotCache.get(id);
    const detail = (window.KORONUS_ITEM_DETAILS || {}).items?.[id];
    const slot = detail?.equipmentType || {};
    const label = String(slot.zh || slot.en || "").trim();
    equipmentSlotCache.set(id, label);
    return label;
  }

  function isEquipment(item) {
    if (!item) return false;
    // 舰船条目要分成两类：舰船装备参与装备标黄/优先排序，舰船组件（货物）
    // 绝不能参与。不能再用“cargoType=舰船”一概排除，否则真正的舰船武器、
    // 装甲也会被当成货物。
    if (isShipCargo(item)) return false;
    if (isShipEquipment(item)) return true;
    if (item.equipment === true || item.type === "equipment" || item.category === "equipment") return true;
    // Some native cache rows are exported as plain items but still carry an
    // equipment slot. Count those as gear too; otherwise a stash's weapons /
    // implants can fall below its consumables after a data refresh.
    const label = equipmentSlotLabel(item);
    return Boolean(label) && !CONSUMABLE_SLOT.test(label);
  }

  // 可用类（可用 / 医疗包 / 手雷）在列表里统一用白色字，和装备的金色、
  // 杂项的灰色区分开，一眼能看出“这是能直接用的东西”。
  function isConsumable(item) {
    if (!item) return false;
    const label = shipDisplayLabel(item) || slotType(item) || equipmentSlotLabel(item);
    return CONSUMABLE_SLOT.test(String(label).trim());
  }

  // Count every enemy on the current map carrying an item. Enemy detail uses
  // this to put one-off (named) drops above gear shared by many enemies.
  function mapEnemyItemFrequency() {
    const mapId = state.current && state.current.id;
    const counts = new Map();
    const enemies = (window.KORONUS_MAP_ENEMIES && window.KORONUS_MAP_ENEMIES.maps
      && window.KORONUS_MAP_ENEMIES.maps[mapId]) || [];
    for (const enemy of enemies) {
      for (const item of enemyLootDrops(enemy)) {
        const key = itemKey(item);
        if (!key) continue;
        counts.set(key, (counts.get(key) || 0) + (Number(item.quantity) || 1));
      }
    }
    return counts;
  }

  function enemyDropsInDisplayOrder(node) {
    const counts = mapEnemyItemFrequency();
    return [...enemyLootDrops(node)].sort((a, b) =>
      (Number(isEquipment(b)) - Number(isEquipment(a)))
      || ((counts.get(itemKey(a)) || 1) - (counts.get(itemKey(b)) || 1))
      || itemName(a).localeCompare(itemName(b)));
  }

  function displayValue(value) {
    if (value === undefined || value === null || value === "") return "";
    return localized(value) || String(value);
  }

  function hasDc(node) {
    if (!node || !node.check || node.check.dc === undefined || node.check.dc === null) return false;
    const text = String(node.check.dc).trim();
    return text !== "" && Number.isFinite(Number(text));
  }

  function dataset() {
    const data = window.KORONUS_LOCATION_DATA;
    return data && typeof data === "object" ? data : null;
  }

  function findEntry(kind, id) {
    const data = dataset();
    if (!data) return null;
    const key = String(id);
    const list = kind === "system" ? data.systems : kind === "story" ? data.storyLocations : data.maps;
    if (!Array.isArray(list)) return null;
    return list.find((entry) => entry && String(entry.id) === key) ||
      (kind === "system" ? list.find((entry) => entry && String(entry.systemId) === key) : null) ||
      null;
  }

  function findMap(id) {
    return findEntry("map", id);
  }

  function findStory(id) {
    return findEntry("story", id);
  }

  function storyEntry(story) {
    if (!story) return null;
    const map = findMap(story.mapId);
    if (!map) return { ...story, nodes: Array.isArray(story.nodes) ? story.nodes : [] };
    const entry = { ...map, ...story, nodes: Array.isArray(story.nodes) ? story.nodes : map.nodes || [] };
    for (const key of ["variantIndex", "entryLabel", "entryLabelKey", "sublocationId", "parentSystemId", "parentLocationId"]) delete entry[key];
    return entry;
  }

  function storyParentName(entry) {
    if (!entry || !entry.parentLocationId) return "";
    const parent = findStory(entry.parentLocationId);
    if (!parent) return "";
    const parentMap = findMap(parent.mapId);
    const sublocation = findSublocationDeep(parent, entry.sublocationId);
    if (parentMap && sublocation) {
      const points = nodesOf(parentMap).filter((node) => node.type === "point");
      const matchingPoint = points.find((node) => entityName(node, "unknownName") === entityName(sublocation, "unknownName"));
      if (matchingPoint) return entityName(matchingPoint, "unknownName");
      if (parent.id === "rykad") {
        const minoris = points.find((node) => node.name && node.name.en === "Rykad Minoris");
        if (minoris) return entityName(minoris, "unknownName");
      }
    }
    return entityName(parent, "unknownName");
  }

  function sublocationKey(parentKind, parentId, sublocationId) {
    return `${parentKind}:${parentId}:${sublocationId}`;
  }

  function sublocationContext(id) {
    const data = dataset();
    if (!data) return null;
    const [parentKind, parentId, sublocationId] = String(id).split(":");
    if (!["system", "story"].includes(parentKind) || !parentId || !sublocationId) return null;
    const parent = findEntry(parentKind, parentId);
    if (!parent) return null;
    const containers = sublocationContainers(parent);
    for (const [nodeId, container] of containers) {
      const sublocation = (Array.isArray(container.sublocations) ? container.sublocations : [])
        .find((item) => item && String(item.id) === sublocationId);
      if (sublocation) return { parentKind, parentId, nodeId, sublocation };
    }
    return null;
  }

  function resolveEntry(kind, id) {
    if (kind === "story") return storyEntry(findStory(id));
    if (kind === "sublocation") {
      const context = sublocationContext(id);
      return context ? context.sublocation : null;
    }
    return findEntry(kind, id);
  }

  function nodesOf(entry) {
    return entry && Array.isArray(entry.nodes) ? entry.nodes.filter((node) => node && typeof node === "object") : [];
  }

  // Interactive NPCs and area exits come from their own native extracts and are
  // keyed by map id; they are merged in at read time so the map records stay the
  // single source of truth for caches/points.
  const extraNodeCache = new Map();

  // Skill-gated caches, doors and traps, generated from the game assemblies and
  // scene blueprints. Caches keep their native node identity so the existing
  // stash list and loot panel stay untouched; doors/traps are extra pins.
  const SKILL_POINTS = (window.KORONUS_SKILL_POINTS && window.KORONUS_SKILL_POINTS.maps) || {};

  function skillPointsOf(entry) {
    return entry && entry.id ? (SKILL_POINTS[String(entry.id)] || null) : null;
  }

  function skillPointName(point) {
    if (!point) return null;
    const skill = String(point.skillName || "").trim() || "技能";
    return { zh: `需${skill}检定点位`, en: `${skill} check point` };
  }

  function skillPointLabel(point) {
    return point ? "需检定" : "";
  }

  function skillPointAction(point) {
    if (point.kind === "trap") return "解除后经验";
    if (point.kind === "mechanism") return "检定后经验";
    return "开启后经验";
  }

  function skillPointCheckText(point) {
    if (!point) return "";
    return `${point.skillName || ""}DC ${point.dc} · ${skillPointAction(point)} +${point.xp}`;
  }

  function skillPointHoverText(node) {
    const point = node && node.skillCheck;
    if (!point) return "";
    return `${skillPointLabel(point)}\n${skillPointCheckText(point)}`;
  }

  function attachCacheSkillPoints(entry, nodes) {
    const record = skillPointsOf(entry);
    if (!record || !Array.isArray(nodes) || !nodes.length) return;
    const byId = new Map();
    for (const node of nodes) {
      if (node && (node.type === "cache" || node.type === "loot")) byId.set(String(node.id), node);
    }
    for (const point of record.points || []) {
      if (!point || point.kind !== "cache") continue;
      const node = byId.get(String(point.nodeId));
      if (node) node.skillCheck = point;
    }
  }

  function npcPointName(raw) {
    const named = raw && raw.name && (raw.name.zh || raw.name.en);
    return named ? { zh: raw.name.zh || raw.name.en, en: raw.name.en || raw.name.zh } : null;
  }

  function entranceName(raw) {
    const ids = [];
    if (raw && raw.targetMapId) ids.push(raw.targetMapId);
    if (raw && Array.isArray(raw.targetMapIds)) ids.push(...raw.targetMapIds);
    // 同一张图内的出入口（如迷宫各场景互连）自带名字，优先用它的，不然全变成地图名。
    const own = npcPointName(raw);
    if (own) return { name: own, mapId: ids.find((id) => findMap(id)) || ids[0] || "" };
    for (const id of ids) {
      const map = findMap(id);
      if (!map) continue;
      // 名字留空：渲染时用目标地图的当前名字（含用户改名），不在这里固化。
      return { name: null, mapId: id };
    }
    const fallback = own || (raw && raw.label ? { zh: raw.label, en: raw.label } : { zh: t("entranceTag"), en: t("entranceTag") });
    return { name: fallback, mapId: ids.find((id) => findMap(id)) || "" };
  }

  // 地图的中英名对，优先用用户的改名字，其次才是游戏里的官方名。
  function mapNamePair(map) {
    if (!map) return null;
    const base = localizedPair(map.entryLabel) || localizedPair(map.name);
    const zh = window.KoronusText?.label(`map:${map.id}:name`, "zh", "") || (base && base.zh) || "";
    const en = window.KoronusText?.label(`map:${map.id}:name`, "en", "") || (base && base.en) || zh;
    return zh || en ? { zh: zh || en, en: en || zh } : null;
  }

  function localizedPair(value) {
    if (!value) return null;
    if (typeof value === "string") return value.trim() ? { zh: value, en: value } : null;
    const zh = String(value.zh || "").trim();
    const en = String(value.en || "").trim();
    return zh || en ? { zh: zh || en, en: en || zh } : null;
  }

  function extraNodesOf(entry) {
    if (!entry || !entry.id) return [];
    const key = String(entry.id);
    if (extraNodeCache.has(key)) return extraNodeCache.get(key);
    const result = [];
    const npcMaps = window.KORONUS_MAP_NPCS && window.KORONUS_MAP_NPCS.maps;
    const bookmarkMaps = window.KORONUS_MAP_BOOKMARKS && window.KORONUS_MAP_BOOKMARKS.maps;
    const banterMaps = window.KORONUS_MAP_BANTERS && window.KORONUS_MAP_BANTERS.maps;
    const enemyMaps = window.KORONUS_MAP_ENEMIES && window.KORONUS_MAP_ENEMIES.maps;
    const entranceMaps = window.KORONUS_MAP_ENTRANCES && window.KORONUS_MAP_ENTRANCES.maps;
    const doorMaps = window.KORONUS_MAP_DOORS && window.KORONUS_MAP_DOORS.maps;
    const shipExitMaps = window.KORONUS_MAP_SHIP_EXITS && window.KORONUS_MAP_SHIP_EXITS.maps;
    const shipExit = shipExitMaps && shipExitMaps[key];
    const shipExitChoiceMapIds = new Set(
      (shipExit && Array.isArray(shipExit.choices) ? shipExit.choices : [])
        .filter((choice) => choice && choice.kind === "map" && choice.mapId)
        .map((choice) => choice.mapId)
    );
    // 手写书本标记层：和自动提取的地图数据分开存，重导地图不会冲掉。
    for (const raw of (bookmarkMaps && bookmarkMaps[key]) || []) {
      if (!raw || !finiteNumber(raw.px) || !finiteNumber(raw.py)) continue;
      result.push({
        id: raw.id,
        type: "cache",
        name: raw.name || {},
        localizationKey: raw.localizationKey || "",
        px: raw.px,
        py: raw.py,
        hidden: raw.hidden === true,
        items: [],
        itemGroups: raw.itemGroups || null,
        bookMarker: true,
        bookMarkerColor: raw.bookMarkerColor || "",
        bookMarkerLabel: raw.bookMarkerLabel || null,
        bookMarkerTag: raw.bookMarkerTag || null,
        bookMarkerScale: raw.bookMarkerScale,
        bookPuzzle: raw.bookPuzzle === true,
        bookMarkerBadge: raw.bookMarkerBadge,
        bookMarkerBadgeScale: raw.bookMarkerBadgeScale,
        questBadgeSide: raw.questBadgeSide || "",
        bookMarkerIcon: raw.bookMarkerIcon || "",
        bookMarkerMuted: raw.bookMarkerMuted === true,
        bookMarkerLabelMinScale: raw.bookMarkerLabelMinScale,
        bookMarkerNoLabel: raw.bookMarkerNoLabel === true,
        bookMarkerLabelOnlyEmphasized: raw.bookMarkerLabelOnlyEmphasized === true,
        labelDx: raw.labelDx,
        labelDy: raw.labelDy,
        note: raw.note || null,
        questNote: raw.questNote || null,
        guide: raw.guide || null,
        source: raw.source || null,
      });
    }
    for (const raw of (banterMaps && banterMaps[key]) || []) {
      if (!raw || !finiteNumber(raw.px) || !finiteNumber(raw.py)) continue;
      result.push({
        id: raw.id,
        type: "banter",
        name: raw.name || { zh: "队友闲聊", en: "Companion Banter" },
        localizationKey: "",
        px: raw.px,
        py: raw.py,
        items: Array.isArray(raw.items) ? raw.items : [],
        note: raw.note || null,
        source: raw.source || null,
      });
    }
    for (const raw of (npcMaps && npcMaps[key]) || []) {
      const name = npcPointName(raw);
      if (!name || !finiteNumber(raw.px) || !finiteNumber(raw.py)) continue;
      result.push({
        id: raw.id,
        type: "npc",
        name,
        localizationKey: raw.localizationKey || "",
        px: raw.px,
        py: raw.py,
        blueprint: raw.blueprint,
        dialog: raw.dialog,
        boss: raw.boss === true,
        questChainId: raw.questChainId || "",
        questStep: raw.questStep,
        questStepTotal: raw.questStepTotal,
        questTrigger: raw.questTrigger === true,
        // 队友救援点等人工书标：和储藏点共用书页几何，但字号/序号/自定义标签单独给。
        bookMarker: raw.bookMarker === true,
        bookMarkerColor: raw.bookMarkerColor || "",
        bookMarkerStoryIndex: raw.bookMarkerStoryIndex === true,
        bookMarkerLabel: raw.bookMarkerLabel || null,
        bookMarkerTag: raw.bookMarkerTag || null,
        bookMarkerIcon: raw.bookMarkerIcon || "",
        bookMarkerMuted: raw.bookMarkerMuted === true,
        bookMarkerBadge: raw.bookMarkerBadge,
        bookMarkerScale: raw.bookMarkerScale,
        bookMarkerBadgeScale: raw.bookMarkerBadgeScale,
        bookMarkerNoLabel: raw.bookMarkerNoLabel === true,
        bookMarkerLabelOnlyEmphasized: raw.bookMarkerLabelOnlyEmphasized === true,
        questNote: raw.questNote || null,
        note: raw.note || null,
      });
    }
    for (const raw of (enemyMaps && enemyMaps[key]) || []) {
      if (!finiteNumber(raw.px) || !finiteNumber(raw.py)) continue;
      result.push({
        id: raw.id,
        type: "enemy",
        name: raw.name || {},
        localizationKey: "",
        px: raw.px,
        py: raw.py,
        unitGuid: raw.unitGuid,
        difficulty: raw.difficulty || "",
        maxHP: raw.maxHP,
        spawnOnSceneInit: raw.spawnOnSceneInit === true,
        // Authored combat grouping, verbatim from the scene hierarchy.
        batch: raw.batch || null,
        batchKind: raw.batchKind || null,
        batchIndex: Number.isFinite(raw.batchIndex) ? raw.batchIndex : null,
        group: typeof raw.group === "string" ? raw.group : null,
        conditional: raw.conditional === true,
        note: raw.note || null,
        drops: Array.isArray(raw.drops) ? raw.drops : [],
      });
    }
    // Two enter points can stand in the SAME doorway and lead into two different
    // rooms (Quetza Temer's jungle door is both the Outpost and the Totem camp),
    // and several doorways can lead into one interior (the prison planet has
    // three exits into JailPlanetoid_Indoor). Coincident markers are separated
    // later, in screen space, by pinLayoutFor(); here they only need a label, so
    // repeated part names are numbered in reading order (top-to-bottom, then
    // left-right).
    const doorRows = ((doorMaps && doorMaps[key]) || [])
      .filter((raw) => finiteNumber(raw.px) && finiteNumber(raw.py));
    const partGroups = new Map();
    for (const raw of doorRows) {
      const part = typeof raw.targetPartName === "string" ? raw.targetPartName.trim() : "";
      if (!part) continue;
      if (!partGroups.has(part)) partGroups.set(part, []);
      partGroups.get(part).push(raw);
    }
    const partOrdinal = new Map();
    for (const [part, rows] of partGroups) {
      if (rows.length < 2) continue;
      rows.slice().sort((a, b) => (a.py - b.py) || (a.px - b.px))
        .forEach((raw, index) => partOrdinal.set(raw, `${part} ${index + 1}/${rows.length}`));
    }
    for (const raw of doorRows) {
      const partLabel = partOrdinal.get(raw)
        || (typeof raw.targetPartName === "string" && raw.targetPartName.trim() ? raw.targetPartName.trim() : null);
      result.push({
        id: `${key}-door-${raw.enterGameObject || raw.enterGuid}`,
        type: "door",
        name: raw.targetName || null,
        // Every AreaPart inherits the PARENT AREA's shared display name (both
        // Quetza parts resolve to "格扎尔特默"), so the part's own developer name
        // is the only thing that tells two interiors of one area apart. It is
        // shown verbatim, never prettified.
        targetPartName: partLabel,
        localizationKey: "",
        px: raw.px,
        py: raw.py,
        enterGameObject: raw.enterGameObject,
        loot: Array.isArray(raw.loot) ? raw.loot : [],
        enemies: Array.isArray(raw.enemies) ? raw.enemies : [],
        npcs: Array.isArray(raw.npcs) ? raw.npcs : [],
        dropped: Array.isArray(raw.dropped) ? raw.dropped : [],
        // A room can have several chapter states but one physical door.  Keep
        // the map ids on the door so the popover can open the exact state.
        mapIds: Array.isArray(raw.mapIds)
          ? raw.mapIds.filter((mapId) => typeof mapId === "string" && mapId)
          : [],
      });
    }
    for (const raw of (entranceMaps && entranceMaps[key]) || []) {
      if (!finiteNumber(raw.px) || !finiteNumber(raw.py)) continue;
      // The green ship point already carries the exits listed in its chooser.
      // Only suppress those; a separate doorway such as Atrium -> Palace is
      // not in the chooser and must still be drawn.
      if (shipExit && (raw.targetMapId === "voidship-bridge"
        || shipExitChoiceMapIds.has(raw.targetMapId))) continue;
      const resolved = entranceName(raw);
      const isStart = raw.kind === "start";
      if (!resolved.mapId && !isStart) continue;
      result.push({
        id: raw.id,
        type: isStart ? "start" : "entrance",
        name: resolved.name,
        localizationKey: "",
        px: raw.px,
        py: raw.py,
        targetMapId: resolved.mapId,
        sourceName: raw.sourceName,
        quietLabel: raw.quietLabel === true,
        linkedNodeId: raw.linkedNodeId || "",
        note: raw.note || null,
        mazeArea: raw.mazeArea || "",
        routeStep: finiteNumber(raw.routeStep) ? Number(raw.routeStep) : 0,
        routeName: raw.routeName || "",
        mainLine: raw.mainLine === true,
      });
    }
    const skillRecord = skillPointsOf(entry);
    for (const [index, point] of ((skillRecord && skillRecord.points) || []).entries()) {
      if (!point || point.kind === "cache") continue;
      const name = skillPointName(point);
      if (!name || !finiteNumber(point.x) || !finiteNumber(point.y)) continue;
      result.push({
        id: `${key}-${point.kind}-${index}`,
        type: point.kind === "trap" ? "trap" : point.kind === "mechanism" ? "mechanism" : "skilldoor",
        name,
        localizationKey: "",
        px: Number(point.x),
        py: Number(point.y),
        skillCheck: point,
      });
    }
    if (shipExit && finiteNumber(shipExit.px) && finiteNumber(shipExit.py)) {
      result.push({
        id: shipExit.id || `${key}-ship-exit`,
        type: "ship-exit",
        name: localizedPair(shipExit.name) || { zh: t("shipExitTag"), en: t("shipExitTag") },
        localizationKey: "",
        px: Number(shipExit.px),
        py: Number(shipExit.py),
        systemId: shipExit.systemId || "",
        choices: Array.isArray(shipExit.choices) ? shipExit.choices : [],
        quietLabel: true,
      });
    }
    extraNodeCache.set(key, result);
    return result;
  }

  // Every marker drawn on a map: the record's own nodes plus NPC/exit points.
  // Points deleted from this map with the marker-mode right click are filtered
  // here, which covers drawing, hit testing, the sidebar and navigation list.
  function mapNodesOf(entry) {
    const nodes = nodesOf(entry).concat(extraNodesOf(entry));
    attachCacheSkillPoints(entry, nodes);
    const isCurrent = Boolean(entry && state.current && entry === state.current.entry);
    if (!isCurrent) return nodes;
    const key = currentMapKey();
    return nodes.filter((node) => !window.KoronusAnnotations?.isPointHidden?.(key, node.id));
  }

  function sublocationsOf(entry) {
    return entry && Array.isArray(entry.sublocations) ? entry.sublocations.filter((item) => item && typeof item === "object") : [];
  }

  // Interior-map ids a sublocation can open, restricted to maps actually loaded.
  function sublocationMapIds(sublocation) {
    if (!sublocation || !Array.isArray(sublocation.mapIds)) return [];
    return sublocation.mapIds.filter((mapId) => findMap(mapId));
  }

  // 子地点可以再套子地点（例如 货运区域 → 织血罗网圣殿）。计算一个
  // 文件夹下所有层级的真实地图，避免上层列表漏掉嵌套地图或重复平铺。
  function sublocationTreeMapIds(sublocation, out = new Set()) {
    if (!sublocation || typeof sublocation !== "object") return out;
    for (const mapId of sublocationMapIds(sublocation)) out.add(String(mapId));
    for (const child of sublocationsOf(sublocation)) sublocationTreeMapIds(child, out);
    return out;
  }

  // A variant number is only meaningful when the same area really is split into
  // several in-game maps.  虚空舰地下墓穴 / 虚空舰礼拜堂 / 导航者圣所 carry
  // variantIndex 1 as a one-off, and the old code printed "… 1" on them, which
  // made the sidebar look like a numbered list of duplicates.
  const siblingCountCache = new Map();

  function siblingCount(map) {
    if (!map) return 0;
    const official = localized(map.entryLabel) || localized(map.name);
    const key = official || String(map.id);
    if (siblingCountCache.has(key)) return siblingCountCache.get(key);
    const data = dataset();
    let count = 0;
    for (const entry of (data && Array.isArray(data.maps)) ? data.maps : []) {
      if (!entry) continue;
      const other = localized(entry.entryLabel) || localized(entry.name);
      if ((other || String(entry.id)) === key) count += 1;
    }
    siblingCountCache.set(key, count);
    return count;
  }

  function variantName(map) {
    if (!map) return t("unknownName");
    const official = localized(map.entryLabel) || localized(map.name) || t("unknownName");
    const custom = window.KoronusText?.label(`map:${map.id}:name`, state.language, "") || "";
    const name = custom || official;
    // The variant number belongs to the official multi-version map name.  A
    // user-supplied name is a complete replacement and must not gain " 1/2"
    // after the next navigation rebuild.
    if (custom || !Number.isInteger(map.variantIndex)) return name;
    if (siblingCount(map) < 2) return name;
    return `${name} ${map.variantIndex}`;
  }

  function makeElement(tag, className, text, textKey, fallback) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined && text !== null) element.textContent = String(text);
    if (textKey) window.KoronusText?.mark(element, textKey, fallback || String(text || ""));
    return element;
  }

  function showToast(message) {
    if (!dom || !dom.toast) return;
    window.clearTimeout(state.toastTimer);
    dom.toast.textContent = message;
    dom.toast.hidden = false;
    state.toastTimer = window.setTimeout(() => {
      if (dom && dom.toast) dom.toast.hidden = true;
    }, 2800);
  }

  function setGeometry(entry) {
    if (!entry) {
      state.imageWidth = 0;
      state.imageHeight = 0;
      state.coordinateScale = 1;
      state.content = { x: 0, y: 0, width: 1, height: 1 };
      return;
    }
    const naturalWidth = state.image && state.image.naturalWidth ? state.image.naturalWidth : 1;
    const naturalHeight = state.image && state.image.naturalHeight ? state.image.naturalHeight : 1;
    const webWidth = positiveNumber(entry.webWidth, positiveNumber(entry.width, naturalWidth));
    const webHeight = positiveNumber(entry.webHeight, positiveNumber(entry.height, naturalHeight));
    const sourceWidth = positiveNumber(entry.width, webWidth);
    state.imageWidth = webWidth;
    state.imageHeight = webHeight;
    state.coordinateScale = webWidth / sourceWidth;

    const supplied = entry.content && typeof entry.content === "object" ? entry.content : {};
    const x = clamp(finiteNumber(supplied.x) ? supplied.x : 0, 0, webWidth);
    const y = clamp(finiteNumber(supplied.y) ? supplied.y : 0, 0, webHeight);
    const width = clamp(positiveNumber(supplied.width, webWidth - x), 0.001, webWidth - x);
    const height = clamp(positiveNumber(supplied.height, webHeight - y), 0.001, webHeight - y);
    state.content = { x, y, width, height };
  }

  function updateScaleBounds() {
    state.minScale = Math.max(0.005, state.fitScale * 0.2);
    state.maxScale = Math.max(4, state.fitScale * 24);
  }

  /* Clamp panning inside the visible strip. The sidebar overlays the canvas, so
   * the "free" area is inset on the left by its live width. Even when the map
   * fits at 100% we still leave slack, otherwise a fitted map cannot be dragged
   * sideways at all. */
  function constrainView() {
    if (!state.current || !state.current.entry || !state.width || !state.height) return;
    const box = fitInsets();
    const viewWidth = Math.max(1, box.right - box.left);
    const viewHeight = Math.max(1, box.bottom - box.top);
    const contentWidth = state.content.width * state.scale;
    const contentHeight = state.content.height * state.scale;
    const centeredX = box.left + (viewWidth - contentWidth) / 2 - state.content.x * state.scale;
    const centeredY = box.top + (viewHeight - contentHeight) / 2 - state.content.y * state.scale;
    const slackX = Math.max(60, viewWidth * 0.45) + Math.max(0, contentWidth - viewWidth) / 2;
    const slackY = Math.max(60, viewHeight * 0.45) + Math.max(0, contentHeight - viewHeight) / 2;
    state.offsetX = clamp(state.offsetX, centeredX - slackX, centeredX + slackX);
    state.offsetY = clamp(state.offsetY, centeredY - slackY, centeredY + slackY);
  }

  /* The sidebar overlays the canvas, so fitting must centre the map in the strip
   * that is actually visible next to it. Width comes from the live element so it
   * tracks the shared sidebar width. */
  function fitInsets() {
    const padding = state.width < 600 ? 12 : 30;
    // Cached by resizeCanvas. Reading getBoundingClientRect here forces a
    // layout on every wheel event, which made zooming noticeably janky.
    const sidebarWidth = state.sidebarWidth || (dom && dom.sidebar ? dom.sidebar.getBoundingClientRect().width : 0);
    const left = sidebarWidth + padding;
    // 右侧浮层（地点详情 #locationPanel、被搬进地点视图的星系详情 #detailPanel）
    // 都会压住地图，整图适配时必须把它们都让出来。
    // 以前只算了 #locationPanel，进入星系/地图时 #detailPanel 已经在右侧显示，
    // 但地图仍按整幅画布居中，于是整体向右移、右侧还被面板盖住。
    let right = state.width - padding;
    if (dom && dom.canvas) {
      const panel = (dom && dom.panel) || document.getElementById("locationPanel");
      const detail = document.getElementById("detailPanel");
      const locationView = document.getElementById("locationView");
      const candidates = [];
      if (panel && !panel.hidden) candidates.push(panel);
      if (detail && locationView && locationView.contains(detail) && !detail.hidden) candidates.push(detail);
      if (candidates.length) {
        const canvasBox = dom.canvas.getBoundingClientRect();
        const ratio = state.width / Math.max(1, canvasBox.width);
        candidates.forEach((el) => {
          const box = el.getBoundingClientRect();
          // 窄屏时面板会改成贴底整宽（left 12px），不该拿来当右侧留白。
          if (box.width < 40 || box.height < 40) return;
          const panelLeft = (box.left - canvasBox.left) * ratio;
          if (panelLeft > state.width * 0.45) right = Math.min(right, panelLeft - 12);
        });
      }
    }
    return { left, top: padding, right, bottom: state.height - padding };
  }

  function fitView() {
    if (!state.current || !state.current.entry || !state.width || !state.height) return;
    cancelCameraAnimation();
    if (!state.sidebarWidth && dom && dom.sidebar) state.sidebarWidth = dom.sidebar.getBoundingClientRect().width;
    setGeometry(state.current.entry);
    const box = fitInsets();
    // 记住这次适配用的可视区域：点门缓动时要落到同一块区域的正中，
    // 而不是落在被右侧面板压住的一半里。
    state.fitBox = box;
    const availableWidth = Math.max(1, box.right - box.left);
    const availableHeight = Math.max(1, box.bottom - box.top);
    state.fitScale = Math.min(availableWidth / state.content.width, availableHeight / state.content.height);
    state.scale = state.fitScale;
    updateScaleBounds();
    const centerX = (box.left + box.right) / 2;
    const centerY = (box.top + box.bottom) / 2;
    state.offsetX = centerX - (state.content.x + state.content.width / 2) * state.scale;
    state.offsetY = centerY - (state.content.y + state.content.height / 2) * state.scale;
    state.hasInteracted = false;
    constrainView();
    updateControls();
    requestDraw();
  }

  function zoomAt(factor, x, y, drawNow = false) {
    if (!state.current || !state.current.entry || !state.width || !state.height) return;
    cancelCameraAnimation();
    const anchorX = (x - state.offsetX) / state.scale;
    const anchorY = (y - state.offsetY) / state.scale;
    const nextScale = clamp(state.scale * factor, state.minScale, state.maxScale);
    if (Math.abs(nextScale - state.scale) < 0.000001) return;
    state.scale = nextScale;
    state.offsetX = x - anchorX * state.scale;
    state.offsetY = y - anchorY * state.scale;
    state.hasInteracted = true;
    constrainView();
    updateControls();
    if (drawNow) {
      if (state.frame) {
        window.cancelAnimationFrame(state.frame);
        state.frame = 0;
      }
      draw();
      if (hasVisibleSpaceBattle()) requestDraw();
    } else {
      requestDraw();
    }
  }

  function zoomCenter(factor) {
    zoomAt(factor, state.width / 2, state.height / 2);
  }

  function setControlLabel(element, label) {
    if (!element || (element.getAttribute("aria-label") === label && element.title === label)) return;
    element.setAttribute("aria-label", label);
    element.title = label;
  }

  function updateControls() {
    if (!dom) return;
    const zoomedIn = state.scale >= state.maxScale - 0.000001;
    const zoomedOut = state.scale <= state.minScale + 0.000001;
    const disabled = !state.current || !state.current.entry;
    if (dom.zoomIn) {
      const next = zoomedIn || disabled;
      if (dom.zoomIn.disabled !== next) dom.zoomIn.disabled = next;
      setControlLabel(dom.zoomIn, t("zoomIn"));
    }
    if (dom.zoomOut) {
      const next = zoomedOut || disabled;
      if (dom.zoomOut.disabled !== next) dom.zoomOut.disabled = next;
      setControlLabel(dom.zoomOut, t("zoomOut"));
    }
    if (dom.fitButton) setControlLabel(dom.fitButton, t("fit"));
    if (dom.scaleReadout) {
      const percent = state.fitScale > 0 ? Math.round((state.scale / state.fitScale) * 100) : 100;
      const label = `${percent}%`;
      if (dom.scaleReadout.textContent !== label) dom.scaleReadout.textContent = label;
    }
  }

  function resizeCanvas() {
    if (!dom || !dom.stage || !dom.canvas) return;
    const rect = dom.stage.getBoundingClientRect();
    const width = Math.max(0, rect.width);
    const height = Math.max(0, rect.height);
    const dpr = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
    if (dom.sidebar) state.sidebarWidth = dom.sidebar.getBoundingClientRect().width;
    if (state.width === width && state.height === height && state.dpr === dpr) {
      requestDraw();
      return;
    }

    const oldWidth = state.width;
    const oldHeight = state.height;
    const oldScale = state.scale;
    const oldDpr = state.dpr;
    const centerX = oldWidth && oldScale ? (oldWidth / 2 - state.offsetX) / oldScale : 0;
    const centerY = oldHeight && oldScale ? (oldHeight / 2 - state.offsetY) / oldScale : 0;
    state.width = width;
    state.height = height;
    state.dpr = dpr;
    // 浏览器页面缩放 / 窗口尺寸变化会整体换掉画布坐标基准：这时记录里的
    // 指针位置还是旧基准的像素，下一次 pointermove 用「新坐标 - 旧坐标」
    // 当拖动增量，会一步把地图甩到边界。直接结束当前手势，不许拿旧坐标续拖。
    if (oldWidth && oldHeight && (oldWidth !== width || oldHeight !== height || oldDpr !== dpr)) {
      cancelActivePointerGesture();
    }
    dom.canvas.width = Math.max(1, Math.round(width * dpr));
    dom.canvas.height = Math.max(1, Math.round(height * dpr));
    dom.canvas.style.width = `${width}px`;
    dom.canvas.style.height = `${height}px`;

    if (state.current && state.current.entry && width > 0 && height > 0) {
      if (!state.hasSize) {
        state.hasSize = true;
        fitView();
      } else {
        state.offsetX = width / 2 - centerX * state.scale;
        state.offsetY = height / 2 - centerY * state.scale;
        constrainView();
        updateControls();
      }
    }
    requestDraw();
  }

  function hasVisibleSpaceBattle() {
    const entry = state.current && state.current.entry;
    if (!entry || state.current.kind !== "system") return false;
    return mapNodesOf(entry).some((node) => {
      if (!nodeVisibleOnMap(node) || !finiteNumber(node.px) || !finiteNumber(node.py)) return false;
      if (!spaceBattleFor(node)) return false;
      const point = pinPoint(node);
      const margin = 190;
      return !(point.x < -margin || point.x > state.width + margin || point.y < -100 || point.y > state.height + margin);
    });
  }

  // 当前地图上真正可见、可被选中的节点。浮动选中圈只对这类节点生效，
  // 避免选中项被筛选/隐藏后还留一个空转的动画循环。
  function selectedVisibleNode(entry) {
    if (!entry || !state.selected) return null;
    const selectedId = String(state.selected.id || "");
    const node = mapNodesOf(entry).find((row) =>
      String(row.id || "") === selectedId && nodeVisibleOnMap(row) && dlc4NodePassesFilter(row));
    if (!node) return null;
    const point = pinPoint(node);
    const margin = 190;
    if (point.x < -margin || point.x > state.width + margin || point.y < -100 || point.y > state.height + margin) return null;
    return node;
  }

  // 任何被选中的星球/点位都要持续转虚线；书标有自己的紫色流动圈，
  // 也靠这里持续排帧，否则只有在拖动页面触发重绘时才会动一下。
  function hasAnimatedSelection() {
    const entry = state.current && state.current.entry;
    if (!entry || !state.selected) return false;
    if (!["system", "map", "story"].includes(state.current.kind)) return false;
    // 亡者行军的剧情书标属于独立 storyLayer，不在普通 mapNodesOf 里；
    // 选中它时仍要持续排帧，否则紫色流动圈只会在拖动时动。
    if (state.storyLayer && state.current.id === "dlc4" && dlc4StoryVisible(entry)) {
      const selectedId = String(state.selected.id || "");
      if (dlc4StoryGroups(entry).some((group) => String(group.node.id || "") === selectedId)) return true;
    }
    return Boolean(selectedVisibleNode(entry));
  }

  function requestDraw() {
    if (state.frame || !state.open) return;
    state.frame = window.requestAnimationFrame(() => {
      state.frame = 0;
      draw();
      // 海战点位有持续流动的虚线圈；选中项也需要持续排帧，
      // 否则圈只会在拖动/缩放导致重绘时动一下。
      if (hasVisibleSpaceBattle() || hasAnimatedSelection()) requestDraw();
    });
  }

  function drawBackground(ctx) {
    const width = state.width;
    const height = state.height;
    ctx.fillStyle = "#050b10";
    ctx.fillRect(0, 0, width, height);
    const glow = ctx.createRadialGradient(width * 0.48, height * 0.44, 0, width * 0.48, height * 0.44, Math.max(width, height) * 0.72);
    glow.addColorStop(0, "#112631");
    glow.addColorStop(0.55, "#09151d");
    glow.addColorStop(1, "#03070b");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);
    for (let index = 0; index < 90; index += 1) {
      const x = (((index * 73 + 19) % 997) / 997) * width;
      const y = (((index * 137 + 47) % 991) / 991) * height;
      const radius = index % 9 === 0 ? 1.15 : 0.55;
      ctx.globalAlpha = 0.16 + (index % 5) * 0.045;
      ctx.fillStyle = index % 6 === 0 ? "#c5e8ef" : "#7eabb8";
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // The backdrop (radial gradient + 90 stars) never changes while the window
  // size is the same. Rebuilding it on every frame was pure waste during zoom.
  function drawBackgroundLayer(ctx) {
    const key = `${Math.round(state.width)}:${Math.round(state.height)}:${state.dpr}`;
    if (!state.bgCache || state.bgCache.key !== key) {
      const layer = document.createElement("canvas");
      layer.width = Math.max(1, Math.round(state.width * state.dpr));
      layer.height = Math.max(1, Math.round(state.height * state.dpr));
      const layerContext = layer.getContext("2d");
      layerContext.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
      drawBackground(layerContext);
      state.bgCache = { key, layer };
    }
    ctx.drawImage(state.bgCache.layer, 0, 0, state.width, state.height);
  }

  function screenPoint(node) {
    return {
      x: state.offsetX + node.px * state.coordinateScale * state.scale,
      y: state.offsetY + node.py * state.coordinateScale * state.scale,
    };
  }

  // Two markers can sit on the exact same map pixel: the ruins of one landing
  // site hold two caches whose native positions are identical, several dungeons
  // stack crates that way, and one room is both the entrance to two interiors.
  // Drawn as-is they collapse into a single pin, so only whichever is drawn last
  // can be clicked. Overlapping pins are therefore pushed onto a small ring in
  // SCREEN space (not map space), which keeps them apart at every zoom level.
  // The layout is rebuilt whenever the view or the visible kinds change, and hit
  // testing reads the very same offsets, so a click always lands on the pin the
  // user aimed at.
  const PIN_RING = 26;
  const PIN_GAP = 20;
  const pinLayout = { key: "", stamp: "", offsets: new Map() };

  function pinLayoutFor(entry) {
    const key = entry && entry.id ? String(entry.id) : "";
    // Panning moves every pin by the same amount, so the ring offsets stay
    // valid; only zoom and the visible kinds actually change the layout.
    const stamp = [
      state.scale, state.coordinateScale,
      Object.keys(state.kinds).map((name) => (state.kinds[name] ? 1 : 0)).join(""),
    ].join("|");
    if (pinLayout.key === key && pinLayout.stamp === stamp) return pinLayout.offsets;
    const offsets = new Map();
    // Spatial hash instead of scanning every placed pin for every candidate.
    // Large maps used to do tens of thousands of distance checks per zoom frame.
    const buckets = new Map();
    const bucketKey = (x, y) => `${Math.floor(x / PIN_GAP)},${Math.floor(y / PIN_GAP)}`;
    const collides = (x, y) => {
      const gx = Math.floor(x / PIN_GAP);
      const gy = Math.floor(y / PIN_GAP);
      for (let ix = gx - 1; ix <= gx + 1; ix += 1) {
        for (let iy = gy - 1; iy <= gy + 1; iy += 1) {
          const list = buckets.get(`${ix},${iy}`);
          if (!list) continue;
          for (const spot of list) {
            if (Math.hypot(spot.x - x, spot.y - y) < PIN_GAP) return true;
          }
        }
      }
      return false;
    };
    const place = (x, y) => {
      const bucket = bucketKey(x, y);
      const list = buckets.get(bucket);
      if (list) list.push({ x, y });
      else buckets.set(bucket, [{ x, y }]);
    };
    // Enemies are deliberately excluded: they are grouped into bubbles instead.
    const nodes = mapNodesOf(entry)
      .filter((node) => node && node.type !== "enemy")
      .filter((node) => nodeVisibleOnMap(node) && finiteNumber(node.px) && finiteNumber(node.py))
      .slice()
      .sort((a, b) => (a.py - b.py) || (a.px - b.px)
        || String(a.id).localeCompare(String(b.id)));
    for (const node of nodes) {
      const base = screenPoint(node);
      if (!collides(base.x, base.y)) {
        // A pin with no neighbour keeps its exact native position.
        place(base.x, base.y);
        continue;
      }
      let chosen = null;
      for (let step = 0; step < 24 && !chosen; step += 1) {
        const ring = 1 + Math.floor(step / 8);
        const angle = (Math.PI / 4) * (step % 8);
        const candidate = {
          x: base.x + Math.cos(angle) * PIN_RING * ring,
          y: base.y + Math.sin(angle) * PIN_RING * ring,
        };
        if (!collides(candidate.x, candidate.y)) chosen = candidate;
      }
      const spot = chosen || base;
      place(spot.x, spot.y);
      offsets.set(node, { x: spot.x - base.x, y: spot.y - base.y });
    }
    // 敌人平时不参与环形排布（它们会聚成气泡），但如果某个敌人正好压在 NPC、
    // 箱子这类标记上，点击永远命中外层那个，敌人详情就点不开了。这里只给
    // "和其他标记重合"的敌人一个环形偏移；孤立敌人保持原生位置，敌人之间
    // 也不互相推开（否则一整片敌人会被拆散，气泡中心跟着漂）。
    const enemyNodes = mapNodesOf(entry)
      .filter((node) => node && node.type === "enemy")
      .filter((node) => nodeVisibleOnMap(node) && finiteNumber(node.px) && finiteNumber(node.py))
      .slice()
      .sort((a, b) => (a.py - b.py) || (a.px - b.px)
        || String(a.id).localeCompare(String(b.id)));
    for (const node of enemyNodes) {
      const base = screenPoint(node);
      if (!collides(base.x, base.y)) continue;
      let chosen = null;
      for (let step = 0; step < 24 && !chosen; step += 1) {
        const ring = 1 + Math.floor(step / 8);
        const angle = (Math.PI / 4) * (step % 8);
        const candidate = {
          x: base.x + Math.cos(angle) * PIN_RING * ring,
          y: base.y + Math.sin(angle) * PIN_RING * ring,
        };
        if (!collides(candidate.x, candidate.y)) chosen = candidate;
      }
      if (chosen) offsets.set(node, { x: chosen.x - base.x, y: chosen.y - base.y });
    }
    pinLayout.key = key;
    pinLayout.stamp = stamp;
    pinLayout.offsets = offsets;
    return offsets;
  }

  // Where a marker is actually drawn and hit tested.
  function pinPoint(node) {
    const point = screenPoint(node);
    const offset = pinLayout.offsets.get(node);
    return offset ? { x: point.x + offset.x, y: point.y + offset.y } : point;
  }

  // ---------------------------------------------------------------------
  // 成就奖杯层
  // ---------------------------------------------------------------------
  // 奖杯点位来自 assets/data/achievement-pins.js：有 node 的钉在节点上，
  // 有 x/y（precision=coord）的钉在地图真实坐标上，两者都没有的整图级成就
  // 收底部托盘。奖杯的绘制、命中与弹层都在 achievement-trophies.js，这里只
  // 负责把地图坐标换算成屏幕坐标。
  function trophyNodeById(entry, nodeId) {
    if (!entry || !nodeId) return null;
    const wanted = String(nodeId);
    for (const node of mapNodesOf(entry)) {
      if (node && String(node.id) === wanted) return node;
    }
    return null;
  }

  function trophyOptions(entry) {
    if (!entry) return null;
    const sourceWidth = positiveNumber(entry.width, state.imageWidth) || state.imageWidth || 1;
    const sourceHeight = positiveNumber(entry.height, state.imageHeight) || state.imageHeight || 1;
    return {
      mapId: entry.id,
      width: state.width,
      height: state.height,
      font: fontFamily(),
      resolve: (pin) => {
        if (pin.node) {
          const node = trophyNodeById(entry, pin.node);
          return node ? pinPoint(node) : null;
        }
        return screenPoint({
          px: finiteNumber(pin.x) ? pin.x : sourceWidth / 2,
          py: finiteNumber(pin.y) ? pin.y : sourceHeight / 2,
        });
      },
    };
  }

  function trophyAt(point) {
    const entry = state.current && state.current.entry;
    if (!entry || !window.KoronusAchievementTrophies) return null;
    // 左侧「成就」筛选关掉后，点位奖杯和底部托盘都不参与命中。
    if (state.kinds.achievement === false) return null;
    return window.KoronusAchievementTrophies.hit(point, trophyOptions(entry));
  }

  function trophyTrayAt(point) {
    const entry = state.current && state.current.entry;
    if (!entry || !window.KoronusAchievementTrophies?.hitTray) return null;
    if (state.kinds.achievement === false) return null;
    return window.KoronusAchievementTrophies.hitTray(point, {
      ...trophyOptions(entry),
      language: state.language,
    });
  }

  function trophyBackQuery(entry) {
    if (!entry) return "";
    const params = new URLSearchParams();
    params.set(state.current && state.current.kind === "system" ? "system" : "map", entry.id);
    if (state.selected && state.selected.id) params.set("node", String(state.selected.id));
    return `?${params.toString()}`;
  }

  // 把屏幕落点换算回当前地图原图像素坐标；落在图外返回 null。
  function trophyDropPoint(point) {
    const entry = state.current && state.current.entry;
    if (!entry || !state.imageReady || !state.imageWidth || !state.imageHeight) return null;
    if (!Number.isFinite(point.x) || !Number.isFinite(point.y)) return null;
    const webX = (point.x - state.offsetX) / state.scale;
    const webY = (point.y - state.offsetY) / state.scale;
    const content = state.content || { x: 0, y: 0, width: state.imageWidth, height: state.imageHeight };
    if (webX < content.x || webX > content.x + content.width || webY < content.y || webY > content.y + content.height) return null;
    const coordinateScale = positiveNumber(state.coordinateScale, 1);
    const x = webX / coordinateScale;
    const y = webY / coordinateScale;
    const sourceWidth = positiveNumber(entry.width, state.imageWidth);
    const sourceHeight = positiveNumber(entry.height, state.imageHeight);
    if (x < 0 || y < 0 || x > sourceWidth || y > sourceHeight) return null;
    return { x: Math.round(x * 100) / 100, y: Math.round(y * 100) / 100 };
  }

  function openTrophy(pin, event) {
    const entry = state.current && state.current.entry;
    if (!entry || !window.KoronusAchievementTrophies) return;
    state.hoveredTrophy = pin;
    if (dom.hoverNote) dom.hoverNote.hidden = true;
    window.KoronusAchievementTrophies.open(pin, event.clientX, event.clientY, {
      backQuery: trophyBackQuery(entry),
      language: state.language,
      onClose: () => {
        state.selectedTrophyNum = null;
        requestDraw();
      },
      onOverrideChange: () => {
        state.selectedTrophyNum = null;
        state.hoveredTrophy = null;
        requestDraw();
      },
    });
    state.selectedTrophyNum = pin.num;
    requestDraw();
  }

  function fontFamily() {
    return state.language === "zh"
      ? '"Microsoft YaHei", "PingFang SC", "Noto Sans CJK SC", sans-serif'
      : 'Georgia, "Times New Roman", serif';
  }

  function truncateText(ctx, text, maxWidth) {
    if (ctx.measureText(text).width <= maxWidth) return text;
    let shortened = text;
    while (shortened.length > 1 && ctx.measureText(`${shortened}…`).width > maxWidth) {
      shortened = shortened.slice(0, -1);
    }
    return `${shortened}…`;
  }

  function roundedRect(ctx, x, y, width, height, radius) {
    const r = Math.min(radius, width / 2, height / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + width, y, x + width, y + height, r);
    ctx.arcTo(x + width, y + height, x, y + height, r);
    ctx.arcTo(x, y + height, x, y, r);
    ctx.arcTo(x, y, x + width, y, r);
    ctx.closePath();
  }

  // 节点名称沿用主星图的标签样式：直角深色底、左对齐、选中 13px/600，
  // 未选中 11px/400；不要再用地点页原来的圆角胶囊。
  function drawNodeLabel(ctx, line, x, y, accent, emphasized) {
    const entry = typeof line === "string" ? { text: line } : (line || {});
    const raw = entry.text || "";
    if (!raw) return;
    const maxWidth = Math.min(360, Math.max(120, state.width - 8));
    ctx.save();
    ctx.font = `${emphasized ? 600 : 400} ${emphasized ? 13 : 11}px ${fontFamily()}`;
    const text = truncateText(ctx, raw, maxWidth - 7);
    const width = Math.min(maxWidth, Math.ceil(ctx.measureText(text).width) + 7);
    const height = 16;
    const left = clamp(x - width / 2, 4, Math.max(4, state.width - width - 4));
    const top = y;
    ctx.fillStyle = emphasized ? "rgba(4, 15, 19, 0.9)" : "rgba(4, 12, 15, 0.68)";
    ctx.fillRect(left, top, width, height);
    ctx.strokeStyle = emphasized ? "rgba(130, 231, 255, 0.38)" : "rgba(199, 167, 106, 0.16)";
    ctx.lineWidth = 1;
    ctx.strokeRect(left + 0.5, top + 0.5, width - 1, height - 1);
    ctx.fillStyle = accent || "#cfdde0";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(text, left + 3.5, top + height / 2 + 0.5);
    if (window.KoronusText) {
      window.KoronusText.getRegions("locationCanvas").push({
        x: left, y: top, width, height, key: entry.key || "", fallback: entry.fallback || text,
      });
    }
    ctx.restore();
  }

  function drawLabel(ctx, lines, x, y, accent, emphasized) {
    const maxWidth = 184;    const baseSize = emphasized ? 12 : 11;
    const entries = lines.filter(Boolean).map((line) => typeof line === "string" ? { text: line } : line);
    // 逐行字体/配色：装备名走黄色常规体、杂物走灰色，标题行才用亮色，
    // 这样「首个战利品」不会再被当成标题高亮。
    const prepared = entries.map((entry) => {
      const font = `${entry.weight || 600} ${baseSize}px ${fontFamily()}`;
      ctx.font = font;
      return { ...entry, font, text: truncateText(ctx, entry.text, maxWidth - 16) };
    });
    if (!prepared.length) return;
    const widths = prepared.map((line) => {
      ctx.font = line.font;
      return ctx.measureText(line.text).width;
    });
    const width = Math.min(maxWidth, Math.max(...widths) + 18);
    const lineHeight = emphasized ? 16 : 15;
    const height = prepared.length * lineHeight + 10;
    const left = clamp(x - width / 2, 4, Math.max(4, state.width - width - 4));
    const top = y;
    ctx.save();
    roundedRect(ctx, left, top, width, height, 4);
    ctx.fillStyle = emphasized ? "rgba(5, 15, 21, 0.94)" : "rgba(5, 12, 17, 0.84)";
    ctx.fill();
    ctx.strokeStyle = emphasized ? accent : "rgba(130, 174, 187, 0.25)";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    prepared.forEach((line, index) => {
      ctx.font = line.font;
      ctx.fillStyle = line.color || (index === 0 ? (emphasized ? "#edf7f7" : "#d3e1e3") : "#9eb4bb");
      ctx.fillText(line.text, left + width / 2, top + 5 + lineHeight * (index + 0.5), maxWidth - 16);
      if (line.key) {
        window.KoronusText?.getRegions("locationCanvas").push({ x: left, y: top + 5 + lineHeight * index, width, height: lineHeight, key: line.key, fallback: line.text });
      }
    });
    ctx.restore();
  }

  function previewItems(node) {
    const items = Array.isArray(node.items) ? node.items.filter((item) => item && typeof item === "object") : [];
    return items
      .map((item, index) => ({ item, index, equipment: isEquipment(item) ? 1 : 0 }))
      .sort((a, b) => b.equipment - a.equipment || a.index - b.index)
      .map(({ item }) => item);
  }

  function drawPlanet(ctx, node, point) {
    const radius = 8 + (Math.abs(String(node.id).length * 7 + Math.round(Number(node.px) || 0)) % 4);
    const emphasized = node === state.selected || node === state.hovered;
    const tone = dlc4NodeTone(node);
    const accent = tone ? tone.color : (emphasized ? "#f2d493" : "#83dce8");
    const labelAccent = tone ? tone.label : accent;
    ctx.save();
    ctx.shadowColor = accent;
    ctx.shadowBlur = emphasized ? 18 : 10;
    ctx.fillStyle = "#102c36";
    ctx.strokeStyle = accent;
    ctx.lineWidth = emphasized ? 2.2 : 1.5;
    ctx.beginPath();
    ctx.arc(point.x, point.y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = tone ? accent : "rgba(151, 222, 231, 0.42)";
    ctx.globalAlpha = tone ? 0.55 : 1;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(point.x, point.y, radius + 5, (radius + 5) * 0.42, -0.45, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = tone ? labelAccent : "#b8edf0";
    ctx.beginPath();
    ctx.arc(point.x - radius * 0.25, point.y - radius * 0.28, 1.6, 0, Math.PI * 2);
    ctx.fill();

    if (Array.isArray(node.events) && node.events.length) {
      const badgeX = point.x + radius + 6;
      const badgeY = point.y - radius - 5;
      ctx.fillStyle = tone ? tone.color : "#d8b66e";
      ctx.strokeStyle = tone ? tone.label : "#f1d99e";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(badgeX, badgeY, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#101318";
      ctx.font = `700 11px ${fontFamily()}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("?", badgeX, badgeY + 0.5);
    }
    ctx.restore();
    drawNodeLabel(ctx, { text: entityName(node, "unknownName"), key: entityTextKey(node), fallback: entityName(node, "unknownName") }, point.x, point.y + radius + 10, labelAccent, emphasized);
  }

  // A star-chart space battle is an anomaly whose authored chain really enters
  // a BlueprintSpaceCombatArea. Draw it as a red combat pin instead of the
  // ordinary blue planet ring so it is visible at a glance on the system map.
  function drawSpaceBattle(ctx, node, point, battle) {
    const time = performance.now();
    const emphasized = node === state.selected || node === state.hovered;
    const radius = emphasized ? 10 : 8.5;
    const accent = emphasized ? "#ffb2a5" : "#ff6b5f";
    ctx.save();
    ctx.shadowColor = "#ff3d32";
    ctx.shadowBlur = emphasized ? 22 : 13;
    ctx.fillStyle = "rgba(52, 12, 12, 0.96)";
    ctx.strokeStyle = accent;
    ctx.lineWidth = emphasized ? 2.2 : 1.7;
    ctx.beginPath();
    ctx.arc(point.x, point.y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Slow dashed ring: the only pulsing marker on the star chart, matching the
    // idea that this pin starts a fleet engagement rather than a landing.
    const pulse = radius + 5 + Math.sin(time / 380) * 1.5;
    ctx.beginPath();
    ctx.arc(point.x, point.y, pulse, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(255, 77, 64, 0.72)";
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.lineDashOffset = -time / 120;
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = accent;
    ctx.font = `700 ${emphasized ? 12 : 10}px ${fontFamily()}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("⚔", point.x, point.y + 0.5);
    ctx.restore();

    const name = entityName(node, "unknownName");
    drawNodeLabel(ctx, { text: name, key: entityTextKey(node), fallback: name },
      point.x, point.y + radius + 10, accent, emphasized);

    // 剧情海战船的跨星系后续：在点位下方直接标出下一次出现的星系。
    // 详情面板里还有同名跳转按钮，方便从这里直接飞过去。
    const link = spaceBattleLink(battle);
    if (link) {
      const linkText = localized(link.label) || (state.language === "zh" ? "下次出现" : "Next appearance");
      const chapterText = localized(link.chapter) || "";
      const text = chapterText ? `${linkText} · ${chapterText}` : linkText;
      ctx.save();
      ctx.font = `600 ${emphasized ? 11 : 10}px ${fontFamily()}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const width = ctx.measureText(text).width + 18;
      const y = point.y + radius + 27;
      ctx.fillStyle = "rgba(24, 12, 14, 0.94)";
      ctx.strokeStyle = "rgba(255, 146, 132, 0.7)";
      ctx.lineWidth = 1;
      roundedRect(ctx, point.x - width / 2, y - 9, width, 18, 9);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = emphasized ? "#ffd0c8" : "#ffad9f";
      ctx.fillText(text, point.x, y + 0.5);
      ctx.restore();

      // 这艘船要收的 4 个燃烧世界情报：点位下方只显示数量，点开详情后
      // 逐条列出星系/星球并提供跳转，避免把四个跨星系标签堆在星图上。
      const worldCount = Array.isArray(link.burningWorlds) ? link.burningWorlds.length : 0;
      if (worldCount) {
        const worldText = state.language === "zh" ? `燃烧世界情报 ×${worldCount}` : `Burning-world intel ×${worldCount}`;
        ctx.save();
        ctx.font = `600 ${emphasized ? 10 : 9}px ${fontFamily()}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const worldWidth = ctx.measureText(worldText).width + 16;
        const worldY = y + 22;
        ctx.fillStyle = "rgba(34, 27, 14, 0.94)";
        ctx.strokeStyle = "rgba(210, 170, 98, 0.62)";
        ctx.lineWidth = 1;
        roundedRect(ctx, point.x - worldWidth / 2, worldY - 8, worldWidth, 16, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = emphasized ? "#f0d39a" : "#d8bc84";
        ctx.fillText(worldText, point.x, worldY + 0.5);
        ctx.restore();
      }
    }
  }

  // attached to whichever planet hosts them (node.hostNodeId) and drawn just
  // off the planet so the planet itself stays readable.
  const TRIGGER_COLORS = {
    item: { fill: "rgba(26, 34, 16, 0.95)", stroke: "#d2aa62", glyph: "◆" },
    combat: { fill: "rgba(38, 16, 16, 0.95)", stroke: "#e0705f", glyph: "⚔" },
    "combat+item": { fill: "rgba(36, 26, 14, 0.95)", stroke: "#e8a45c", glyph: "✦" },
  };

  function isTriggerNode(node) {
    return Boolean(node && node.type === "event");
  }

  function triggerStyle(node) {
    return TRIGGER_COLORS[node && node.triggerKind] || TRIGGER_COLORS.item;
  }

  function drawTrigger(ctx, node, point) {
    const style = triggerStyle(node);
    const tone = dlc4NodeTone(node);
    const emphasized = node === state.selected || node === state.hovered;
    const radius = emphasized ? 8.5 : 7;
    const accent = tone ? tone.color : style.stroke;
    const labelAccent = tone ? tone.label : style.stroke;
    const fill = tone
      ? (tone.kind === "red" ? "rgba(38, 10, 10, 0.95)"
        : tone.kind === "investigate" ? "rgba(6, 18, 28, 0.95)"
          : tone.kind === "ally" ? "rgba(32, 14, 44, 0.95)"
            : "rgba(20, 26, 28, 0.95)")
      : style.fill;
    ctx.save();
    ctx.shadowColor = accent;
    ctx.shadowBlur = emphasized ? 16 : 7;
    ctx.fillStyle = fill;
    ctx.strokeStyle = accent;
    ctx.lineWidth = emphasized ? 2 : 1.3;
    // Diamond so it reads differently from the round planet markers.
    ctx.beginPath();
    ctx.moveTo(point.x, point.y - radius);
    ctx.lineTo(point.x + radius, point.y);
    ctx.lineTo(point.x, point.y + radius);
    ctx.lineTo(point.x - radius, point.y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = accent;
    ctx.font = `700 8px ${fontFamily()}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(style.glyph, point.x, point.y + 0.5);
    ctx.restore();

    if (emphasized) {
      drawNodeLabel(ctx, { text: entityName(node, "unknownName"), key: entityTextKey(node), fallback: entityName(node, "unknownName") },
        point.x, point.y + radius + 10, labelAccent, true);
    }
  }

  // 可调查点位的问号徽标：点位右上角一枚小蓝圈，颜色与星系地图上的"可调查"
  // 一致，不改变星球本身的绘制，所以同一个点位仍然看得出它是星球/空间站。
  function drawInvestigate(ctx, node, point) {
    const emphasized = node === state.selected || node === state.hovered;
    const accent = emphasized ? "#d9f0ff" : "#7cbfff";
    const x = point.x + 13;
    const y = point.y - 12;
    ctx.save();
    ctx.shadowColor = accent;
    ctx.shadowBlur = emphasized ? 12 : 5;
    ctx.beginPath();
    ctx.arc(x, y, 7.5, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(6, 18, 28, 0.92)";
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = emphasized ? 1.8 : 1.2;
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = accent;
    ctx.font = `700 10px ${fontFamily()}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("?", x, y + 0.5);
    ctx.restore();
  }

  // Landable-site marker: a small ship glyph on the opposite side of the
  // investigation "?" so a planet that is both landable and investigable shows
  // both badges without them overlapping.
  function drawLandable(ctx, node, point) {
    if (!node || !finiteNumber(point?.x) || !finiteNumber(point?.y)) return;
    const emphasized = node === state.selected || node === state.hovered;
    const dlc4 = state.current && state.current.id === "dlc4";
    const accent = dlc4
      ? (emphasized ? "#ffd0c8" : "#ff5a5a")
      : (emphasized ? "#ffe0a3" : "#e8b45c");
    const fill = dlc4 ? "rgba(38, 10, 10, 0.92)" : "rgba(28, 20, 6, 0.92)";
    const x = point.x - 13;
    const y = point.y - 12;
    ctx.save();
    ctx.translate(x, y);
    ctx.shadowColor = accent;
    ctx.shadowBlur = emphasized ? 12 : 5;
    ctx.beginPath();
    ctx.arc(0, 0, 7.5, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = emphasized ? 1.8 : 1.2;
    ctx.stroke();
    ctx.shadowBlur = 0;
    // Ship silhouette pointing up: fuselage + swept wings + engine notch.
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.moveTo(0, -4.4);          // nose
    ctx.lineTo(1.5, -0.8);
    ctx.lineTo(4.6, 3.4);         // right wing tip
    ctx.lineTo(1.4, 2.4);
    ctx.lineTo(0, 3.6);           // engine
    ctx.lineTo(-1.4, 2.4);
    ctx.lineTo(-4.6, 3.4);        // left wing tip
    ctx.lineTo(-1.5, -0.8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // System-space cache marker: a small gold chest on the lower-right of a
  // loot-bearing space node (wreck, cache, drifting cargo...). Kept separate
  // from the landable ship (upper-left) and investigation "?" (upper-right),
  // so any combination of badges can coexist without overlap.
  function drawSystemCache(ctx, node, point) {
    if (!node || !finiteNumber(point?.x) || !finiteNumber(point?.y)) return;
    const emphasized = node === state.selected || node === state.hovered;
    const accent = emphasized ? "#ffe6a8" : "#d8b66e";
    const x = point.x + 13;
    const y = point.y + 12;
    ctx.save();
    ctx.translate(x, y);
    ctx.shadowColor = accent;
    ctx.shadowBlur = emphasized ? 12 : 5;
    ctx.beginPath();
    ctx.arc(0, 0, 7.5, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(28, 20, 6, 0.92)";
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = emphasized ? 1.8 : 1.2;
    ctx.stroke();
    ctx.shadowBlur = 0;
    // Chest body + lid + lock.
    ctx.fillStyle = accent;
    ctx.fillRect(-4.2, -0.6, 8.4, 4.6);
    ctx.fillRect(-4.2, -3.2, 8.4, 2.4);
    ctx.fillStyle = "rgba(28, 20, 6, 0.9)";
    ctx.fillRect(-0.9, -0.9, 1.8, 2.2);
    ctx.restore();
  }

  function drawPoint(ctx, node, point) {
    const emphasized = node === state.selected || node === state.hovered;
    const accent = emphasized ? "#f2d493" : "#82e7ff";
    ctx.save();
    ctx.shadowColor = accent;
    ctx.shadowBlur = emphasized ? 18 : 9;
    ctx.fillStyle = "rgba(8, 28, 35, 0.94)";
    ctx.strokeStyle = accent;
    ctx.lineWidth = emphasized ? 2.2 : 1.5;
    ctx.beginPath();
    ctx.arc(point.x, point.y, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.translate(point.x, point.y);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = accent;
    ctx.fillRect(-3.5, -3.5, 7, 7);
    ctx.restore();
    drawNodeLabel(ctx, { text: entityName(node, "unknownName"), key: entityTextKey(node), fallback: entityName(node, "unknownName") }, point.x, point.y + 20, accent, emphasized);
  }

  // Interactive NPC: a small humanoid silhouette in a rounded bubble. Bosses
  // reuse the same shape with a heavier ring so the fight reads at a glance.
  // ---- 剧情 / 同伴赠予的装备 -------------------------------------------
  // 赠礼优先按「地图 + NPC 蓝图 + npcNodeId」精确绑定；只有旧数据没有
  // npcNodeId 时才退回「地图 + NPC 蓝图」。这样同一张图里两个同 blueprint
  // 的因森蒂娅/婕伊节点不会同时挂上同一件礼物。
  let npcGiftIndexCache = null;
  function npcGiftIndex() {
    if (npcGiftIndexCache) return npcGiftIndexCache;
    const index = new Map();
    for (const gift of (window.KORONUS_NPC_GIFTS || {}).gifts || []) {
      const blueprint = String(gift.npc && gift.npc.blueprint || "").toLowerCase();
      if (!blueprint) continue;
      const nodeId = String(gift.npcNodeId || "").trim();
      for (const mapId of gift.maps && gift.maps.length ? gift.maps : ["*"]) {
        const key = nodeId ? `${mapId}|${blueprint}|${nodeId}` : `${mapId}|${blueprint}`;
        if (!index.has(key)) index.set(key, []);
        index.get(key).push(gift);
      }
    }
    npcGiftIndexCache = index;
    return index;
  }

  function npcGiftList(node) {
    if (!node || node.type !== "npc") return [];
    const blueprint = String(node.blueprint || (node.npc && node.npc.blueprint) || "").toLowerCase();
    if (!blueprint) return [];
    const index = npcGiftIndex();
    const mapId = state.current && state.current.id;
    const nodeId = String(node.id || "").trim();
    const exact = nodeId ? (index.get(`${mapId}|${blueprint}|${nodeId}`) || []) : [];
    const legacy = [...(index.get(`${mapId}|${blueprint}`) || []), ...(index.get(`*|${blueprint}`) || [])];
    const seen = new Set();
    return [...exact, ...legacy].filter((gift) => {
      const key = gift && gift.id ? String(gift.id) : JSON.stringify(gift);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  function npcGiftItems(node) {
    return npcGiftList(node).flatMap((gift) => {
      const flat = gift.items || [];
      const grouped = (gift.groups || []).flatMap((group) => group.items || []);
      return flat.concat(grouped).map((item) => ({ ...item, gift }));
    });
  }

  // 队友气泡闲聊：气泡内三个点。点击后在右侧列出该触发区的全部闲聊对话。
  function drawBanter(ctx, node, point) {
    const emphasized = node === state.selected || node === state.hovered;
    const accent = emphasized ? "#ffffff" : "#a9e4ff";
    const w = 28;
    const h = 19;
    const x = point.x - w / 2;
    const y = point.y - h / 2 - 1;
    ctx.save();
    ctx.shadowColor = accent;
    ctx.shadowBlur = emphasized ? 18 : 8;
    ctx.fillStyle = "rgba(10, 27, 36, 0.96)";
    ctx.strokeStyle = accent;
    ctx.lineWidth = emphasized ? 2.1 : 1.5;
    ctx.beginPath();
    ctx.moveTo(x + 8, y);
    ctx.lineTo(x + w - 8, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + 8);
    ctx.lineTo(x + w, y + h - 8);
    ctx.quadraticCurveTo(x + w, y + h, x + w - 8, y + h);
    ctx.lineTo(x + 12.5, y + h);
    ctx.lineTo(x + 6.5, y + h + 6);
    ctx.lineTo(x + 7.5, y + h);
    ctx.lineTo(x + 8, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - 8);
    ctx.lineTo(x, y + 8);
    ctx.quadraticCurveTo(x, y, x + 8, y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = accent;
    for (const dx of [-6.2, 0, 6.2]) {
      ctx.beginPath();
      ctx.arc(point.x + dx, point.y - 1, 1.85, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    const label = state.language === "zh" ? "闲聊" : "Banter";
    drawNodeLabel(ctx, { text: label, key: "", fallback: label },
      point.x, point.y + h / 2 + 11, accent, emphasized);
  }

  function drawNpcGiftBadge(ctx, point, radius, onLeft = false) {
    // 一把小剑：深色圆底 + 剑身/护手/柄，尺寸跟人物图标配套。默认挂右上角；
    // 这个 NPC 同时也是调查点（右上角要留给问号）时改挂左上角，剑不会被盖住。
    const cx = point.x + (onLeft ? -1 : 1) * radius * 0.78;
    const cy = point.y - radius * 0.78;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, 4.8, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(10, 24, 22, 0.92)";
    ctx.fill();
    ctx.strokeStyle = "rgba(246, 227, 166, 0.55)";
    ctx.lineWidth = 0.9;
    ctx.stroke();
    ctx.translate(cx, cy);
    ctx.rotate(-Math.PI / 4);
    ctx.lineCap = "round";
    ctx.strokeStyle = "#f6e3a6";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -4.4);
    ctx.lineTo(0, 1.2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-2.1, 1.2);
    ctx.lineTo(2.1, 1.2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 1.2);
    ctx.lineTo(0, 3.4);
    ctx.stroke();
    ctx.restore();
  }

  function drawNpc(ctx, node, point) {
    // 任务触发 NPC 用蓝色书标，和储藏点的金色书标、普通 NPC 的蓝色人形标记区分开。
    if (node.questTrigger === true
      || node.bookMarker === true
      || (node.questChainId && Number(node.questStep) === 0)) {
      drawQuestNpcBook(ctx, node, point);
      return;
    }
    const emphasized = node === state.selected || node === state.hovered;
    const boss = node.boss === true;
    // A companion who hands over a story item is worth spotting from the map
    // alone, so that pin borrows the stash gold instead of the neutral NPC teal.
    const gift = npcGiftList(node).length > 0;
    const accent = boss ? "#ef7d6a"
      : gift ? (emphasized ? "#f0cf88" : "#d2aa62")
        : emphasized ? "#ffe2a8" : "#9fe0c8";
    const radius = boss ? 10.5 : 9;
    ctx.save();
    ctx.shadowColor = accent;
    ctx.shadowBlur = emphasized ? 18 : boss ? 12 : 7;
    ctx.fillStyle = boss ? "rgba(44, 16, 14, 0.95)" : gift ? "#332a18" : "rgba(12, 32, 28, 0.94)";
    ctx.strokeStyle = accent;
    ctx.lineWidth = emphasized ? 2.2 : boss ? 1.9 : 1.4;
    ctx.beginPath();
    ctx.arc(point.x, point.y, radius + 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(point.x, point.y - 2.6, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(point.x - 4, point.y + 5);
    ctx.quadraticCurveTo(point.x, point.y - 0.6, point.x + 4, point.y + 5);
    ctx.closePath();
    ctx.fill();
    if (boss) {
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.2;
      ctx.setLineDash([2.5, 2.5]);
      ctx.beginPath();
      ctx.arc(point.x, point.y, radius + 6.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    if (npcGiftList(node).length) drawNpcGiftBadge(ctx, point, radius, isInvestigateNode(node));
    ctx.restore();
    drawNodeLabel(ctx, { text: entityName(node, "unknownName"), key: entityTextKey(node), fallback: entityName(node, "unknownName") },
      point.x, point.y + radius + 12, accent, emphasized || boss);
  }

  // Hostile spawner: a small angular "threat" diamond. Elite/Boss tiers get a
  // second ring so a boss fight is obvious before reading the label.
  function drawEnemy(ctx, node, point) {
    const emphasized = node === state.selected || node === state.hovered;
    const boss = ["Boss", "MiniBoss", "ChapterBoss"].includes(node.difficulty);
    const elite = node.difficulty === "Elite";
    const accent = emphasized ? "#ffd9cf" : boss ? "#f2836b" : elite ? "#e6a06a" : "#c9705a";
    const radius = boss ? 9.5 : elite ? 8 : 7;
    ctx.save();
    ctx.shadowColor = accent;
    ctx.shadowBlur = emphasized ? 18 : boss ? 11 : 6;
    ctx.fillStyle = "rgba(38, 14, 11, 0.94)";
    ctx.strokeStyle = accent;
    ctx.lineWidth = emphasized ? 2.2 : 1.4;
    ctx.beginPath();
    ctx.moveTo(point.x, point.y - radius - 2);
    ctx.lineTo(point.x + radius + 2, point.y);
    ctx.lineTo(point.x, point.y + radius + 2);
    ctx.lineTo(point.x - radius - 2, point.y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.moveTo(point.x - 3.4, point.y - 2.4);
    ctx.lineTo(point.x + 3.4, point.y - 2.4);
    ctx.lineTo(point.x, point.y + 3.6);
    ctx.closePath();
    ctx.fill();
    if (boss) {
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.1;
      ctx.setLineDash([2.5, 2.5]);
      ctx.beginPath();
      ctx.arc(point.x, point.y, radius + 7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
    // Only a hovered/selected pin or a real boss gets a permanent label; on a
    // map with 90 spawners printing 90 names would bury the map.  Everything
    // else is discoverable by hovering, or through its bubble.
    if (emphasized || boss) {
      const label = enemyLabel(node);
      drawLabel(ctx, [{ text: label, key: "", fallback: label }],
        point.x, point.y + radius + 12, accent, true);
    }
  }

  function enemyLabel(node) {
    const name = entityName(node, "unknownName");
    const count = enemyLootDrops(node).length;
    return count ? `${name} · ${count}` : name;
  }

  // A door into an area that has no map of its own: the contents live behind
  // this marker, so it must look like a passage, not like a teleport.
  function drawDoor(ctx, node, point) {
    const emphasized = node === state.selected || node === state.hovered;
    const accent = emphasized ? "#ffe2a8" : "#8fd0c4";
    ctx.save();
    ctx.shadowColor = accent;
    ctx.shadowBlur = emphasized ? 18 : 8;
    ctx.fillStyle = "rgba(13, 30, 30, 0.94)";
    ctx.strokeStyle = accent;
    ctx.lineWidth = emphasized ? 2.2 : 1.5;
    ctx.beginPath();
    ctx.moveTo(point.x, point.y - 10);
    ctx.lineTo(point.x + 9, point.y - 4);
    ctx.lineTo(point.x + 9, point.y + 6);
    ctx.lineTo(point.x, point.y + 12);
    ctx.lineTo(point.x - 9, point.y + 6);
    ctx.lineTo(point.x - 9, point.y - 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(point.x - 3.5, point.y + 5);
    ctx.lineTo(point.x - 3.5, point.y - 2.5);
    ctx.quadraticCurveTo(point.x, point.y - 7, point.x + 3.5, point.y - 2.5);
    ctx.lineTo(point.x + 3.5, point.y + 5);
    ctx.stroke();
    ctx.restore();
    const name = entityName(node, "entranceTag");
    const loot = Array.isArray(node.loot) ? node.loot.length : 0;
    const enemies = Array.isArray(node.enemies) ? node.enemies.length : 0;
    const npcs = Array.isArray(node.npcs) ? node.npcs.length : 0;
    const summary = [
      loot ? format("doorLabelLoot", { n: loot }) : "",
      enemies ? format("doorLabelEnemy", { n: enemies }) : "",
      npcs ? format("doorLabelNpc", { n: npcs }) : "",
    ].filter(Boolean).join(" · ");
    const lines = [{ text: name, key: "", fallback: name }];
    if (summary) lines.push({ text: summary, key: "", fallback: summary });
    drawLabel(ctx, lines, point.x, point.y + 24, accent, emphasized);
  }

  // Skill-gated door: same doorway silhouette as an area exit, but tinted by the
  // skill that opens it so logic and demolition doors read apart at a glance.
  function drawSkillDoor(ctx, node, point) {
    const pointInfo = node.skillCheck || {};
    const emphasized = node === state.selected || node === state.hovered;
    const accent = emphasized ? "#ffe2a8" : pointInfo.skill === 52 ? "#b7a1ee" : "#e0a060";
    ctx.save();
    ctx.shadowColor = accent;
    ctx.shadowBlur = emphasized ? 18 : 8;
    ctx.fillStyle = "rgba(24, 20, 32, 0.94)";
    ctx.strokeStyle = accent;
    ctx.lineWidth = emphasized ? 2.2 : 1.5;
    ctx.beginPath();
    ctx.moveTo(point.x, point.y - 10);
    ctx.lineTo(point.x + 9, point.y - 4);
    ctx.lineTo(point.x + 9, point.y + 6);
    ctx.lineTo(point.x, point.y + 12);
    ctx.lineTo(point.x - 9, point.y + 6);
    ctx.lineTo(point.x - 9, point.y - 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    // Locked-door glyph: a keyhole inside the doorway.
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(point.x - 3.5, point.y + 5);
    ctx.lineTo(point.x - 3.5, point.y - 2.5);
    ctx.quadraticCurveTo(point.x, point.y - 7, point.x + 3.5, point.y - 2.5);
    ctx.lineTo(point.x + 3.5, point.y + 5);
    ctx.stroke();
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(point.x, point.y - 0.5, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    if (node === state.selected) {
      const label = `${pointInfo.skillName || ""}DC ${pointInfo.dc}`;
      drawLabel(ctx, [{ text: label, key: "", fallback: label }], point.x, point.y + 24, accent, true);
    }
  }

  // Trap pin: a spiked jaw, deliberately different from the round enemy pin.
  function drawTrap(ctx, node, point) {
    const pointInfo = node.skillCheck || {};
    const emphasized = node === state.selected || node === state.hovered;
    const accent = emphasized ? "#ffe2a8" : "#e09a4e";
    const radius = 8;
    ctx.save();
    ctx.shadowColor = accent;
    ctx.shadowBlur = emphasized ? 18 : 8;
    ctx.fillStyle = "rgba(38, 24, 12, 0.94)";
    ctx.strokeStyle = accent;
    ctx.lineWidth = emphasized ? 2.2 : 1.5;
    ctx.beginPath();
    for (let index = 0; index < 12; index += 1) {
      const angle = -Math.PI / 2 + (index * Math.PI) / 6;
      const reach = index % 2 === 0 ? radius + 3 : radius - 1;
      const x = point.x + Math.cos(angle) * reach;
      const y = point.y + Math.sin(angle) * reach;
      if (index === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(point.x, point.y, 3.2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(point.x - 2, point.y - 2);
    ctx.lineTo(point.x + 2, point.y + 2);
    ctx.moveTo(point.x + 2, point.y - 2);
    ctx.lineTo(point.x - 2, point.y + 2);
    ctx.stroke();
    ctx.restore();
    if (node === state.selected) {
      const label = `${pointInfo.skillName || ""}DC ${pointInfo.dc}`;
      drawLabel(ctx, [{ text: label, key: "", fallback: label }], point.x, point.y + 22, accent, true);
    }
  }


  // Xenos mechanism pin: a hexagonal cog with an alien eye, tinted green so it
  // never reads as a door, a trap or a red skill chest.
  function drawMechanism(ctx, node, point) {
    const pointInfo = node.skillCheck || {};
    const emphasized = node === state.selected || node === state.hovered;
    const accent = emphasized ? "#ffe2a8" : "#82d6ad";
    const radius = 9;
    ctx.save();
    ctx.shadowColor = accent;
    ctx.shadowBlur = emphasized ? 18 : 8;
    ctx.fillStyle = "rgba(14, 34, 28, 0.94)";
    ctx.strokeStyle = accent;
    ctx.lineWidth = emphasized ? 2.2 : 1.5;
    ctx.beginPath();
    for (let index = 0; index < 6; index += 1) {
      const angle = -Math.PI / 2 + (index * Math.PI) / 3;
      const x = point.x + Math.cos(angle) * radius;
      const y = point.y + Math.sin(angle) * radius;
      if (index === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    // Alien eye: a lens with a vertical slit pupil.
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(point.x - 5, point.y);
    ctx.quadraticCurveTo(point.x, point.y - 5.5, point.x + 5, point.y);
    ctx.quadraticCurveTo(point.x, point.y + 5.5, point.x - 5, point.y);
    ctx.stroke();
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.ellipse(point.x, point.y, 1.4, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    if (node === state.selected) {
      const label = `${pointInfo.skillName || ""}DC ${pointInfo.dc}`;
      drawLabel(ctx, [{ text: label, key: "", fallback: label }], point.x, point.y + 24, accent, true);
    }
  }


  // Area exit: a doorway glyph plus the destination name, so a click is
  // self-explanatory ("travel to X") without opening a picker first.
  // 这扇门只是「落点」而不是出口：对面那端是 -exit- 门，说明这里只能落进来，
  // 不能从原地按原路退回去，所以画成红 X。
  function isLandingEntrance(node) {
    if (!node || !node.linkedNodeId) return false;
    return /-in-/.test(String(node.id)) && /-exit-/.test(String(node.linkedNodeId));
  }

  function drawEntrance(ctx, node, point) {
    const emphasized = node === state.selected || node === state.hovered;
    const landing = isLandingEntrance(node);
    if (landing) {
      const accent = emphasized ? "#ff9c92" : "#e2564d";
      ctx.save();
      ctx.fillStyle = "rgba(36, 12, 12, 0.9)";
      ctx.strokeStyle = accent;
      ctx.lineWidth = emphasized ? 2.8 : 2.1;
      ctx.beginPath();
      ctx.arc(point.x, point.y, 8.5, 0, Math.PI * 2);
      ctx.fill();
      const arm = 4.6;
      ctx.beginPath();
      ctx.moveTo(point.x - arm, point.y - arm);
      ctx.lineTo(point.x + arm, point.y + arm);
      ctx.moveTo(point.x + arm, point.y - arm);
      ctx.lineTo(point.x - arm, point.y + arm);
      ctx.stroke();
      ctx.restore();
      if (!node.quietLabel || emphasized) {
        drawNodeLabel(ctx, { text: entityName(node, "unknownName"), key: entityTextKey(node), fallback: entityName(node, "unknownName") },
          point.x, point.y + 22, accent, emphasized);
      }
      return;
    }
    const accent = emphasized ? "#ffe2a8" : "#c0a8f0";
    ctx.save();
    ctx.shadowColor = accent;
    ctx.shadowBlur = emphasized ? 18 : 8;
    ctx.fillStyle = "rgba(26, 20, 40, 0.94)";
    ctx.strokeStyle = accent;
    ctx.lineWidth = emphasized ? 2.2 : 1.5;
    ctx.beginPath();
    const left = point.x - 8;
    const top = point.y - 9;
    const width = 16;
    const height = 18;
    const r = 3;
    ctx.moveTo(left + r, top);
    ctx.lineTo(left + width - r, top);
    ctx.quadraticCurveTo(left + width, top, left + width, top + r);
    ctx.lineTo(left + width, top + height - r);
    ctx.quadraticCurveTo(left + width, top + height, left + width - r, top + height);
    ctx.lineTo(left + r, top + height);
    ctx.quadraticCurveTo(left, top + height, left, top + height - r);
    ctx.lineTo(left, top + r);
    ctx.quadraticCurveTo(left, top, left + r, top);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(point.x - 3, point.y + 7);
    ctx.lineTo(point.x - 3, point.y - 2);
    ctx.quadraticCurveTo(point.x, point.y - 6, point.x + 3, point.y - 2);
    ctx.lineTo(point.x + 3, point.y + 7);
    ctx.stroke();
    ctx.restore();
    // 密集出入口（迷宫这类一张图几十个门）只在高亮时出字，否则标签互相压死。
    if (!node.quietLabel || emphasized) {
      drawNodeLabel(ctx, { text: entityName(node, "unknownName"), key: entityTextKey(node), fallback: entityName(node, "unknownName") },
        point.x, point.y + 22, accent, emphasized);
    }
  }

  // The one leave point on a landing map.  A green shuttle reads as "back to
  // the voidship" immediately, and it is deliberately larger than a doorway.
  function drawShipExit(ctx, node, point) {
    const emphasized = node === state.selected || node === state.hovered;
    const accent = emphasized ? "#d8ffe6" : "#62f2a4";
    const radius = emphasized ? 15 : 13;
    ctx.save();
    ctx.shadowColor = "#4df29a";
    ctx.shadowBlur = emphasized ? 24 : 13;
    ctx.fillStyle = "rgba(7, 30, 20, 0.96)";
    ctx.strokeStyle = accent;
    ctx.lineWidth = emphasized ? 2.6 : 1.8;
    ctx.beginPath();
    ctx.arc(point.x, point.y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.setLineDash([2, 3]);
    ctx.globalAlpha = emphasized ? 0.8 : 0.52;
    ctx.beginPath();
    ctx.arc(point.x, point.y, radius + 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
    // Shuttle silhouette: nose, swept wings, tail notch.
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.moveTo(point.x, point.y - 9.5);
    ctx.lineTo(point.x + 3.2, point.y - 1);
    ctx.lineTo(point.x + 8.6, point.y + 5.6);
    ctx.lineTo(point.x + 2.8, point.y + 4.3);
    ctx.lineTo(point.x, point.y + 8.2);
    ctx.lineTo(point.x - 2.8, point.y + 4.3);
    ctx.lineTo(point.x - 8.6, point.y + 5.6);
    ctx.lineTo(point.x - 3.2, point.y - 1);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(6, 34, 23, 0.9)";
    ctx.beginPath();
    ctx.ellipse(point.x, point.y - 2.2, 1.5, 2.7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    if (emphasized) {
      drawNodeLabel(ctx, { text: entityName(node, "unknownName"), key: entityTextKey(node), fallback: entityName(node, "unknownName") },
        point.x, point.y + 27, accent, true);
    }
  }

  // 起点 / 落地点：从虚空舰落下来的那一点，比普通传送点更醒目，且始终带标签。
  function drawStart(ctx, node, point) {
    const emphasized = node === state.selected || node === state.hovered;
    const accent = emphasized ? "#e6fff0" : "#8fe3b0";
    ctx.save();
    ctx.strokeStyle = accent;
    ctx.lineWidth = emphasized ? 2.4 : 1.8;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.arc(point.x, point.y, 16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "rgba(9, 30, 20, 0.92)";
    ctx.beginPath();
    ctx.arc(point.x, point.y, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // 落地箭头
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.moveTo(point.x, point.y + 6.4);
    ctx.lineTo(point.x - 5.2, point.y - 1.6);
    ctx.lineTo(point.x - 1.7, point.y - 1.6);
    ctx.lineTo(point.x - 1.7, point.y - 7);
    ctx.lineTo(point.x + 1.7, point.y - 7);
    ctx.lineTo(point.x + 1.7, point.y - 1.6);
    ctx.lineTo(point.x + 5.2, point.y - 1.6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    drawNodeLabel(ctx, { text: state.language === "zh" ? "起点" : "Landing", key: "", fallback: "起点" },
      point.x, point.y + 21, accent, emphasized);
  }

  // 书形标点：和 DLC4「亡者行军」共用同一套双页书图形。
  // 单独抽出来，地图普通储藏点也能复用，不必再画一套近似图标。
  function drawBookGlyph(ctx, point, accent, emphasized, selected, scale = 1) {
    const spine = "rgba(192, 139, 255, 0.5)";
    const glyphScale = Number(scale) || 1;
    ctx.save();
    ctx.translate(point.x, point.y);
    ctx.scale(glyphScale, glyphScale);
    if (selected) {
      const time = performance.now();
      const pulse = 22.5 + Math.sin(time / 420) * 1.4;
      ctx.beginPath();
      ctx.arc(0, 0, pulse, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(203, 154, 255, 0.8)";
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 4]);
      ctx.lineDashOffset = -time / 90;
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.lineDashOffset = 0;
    }
    ctx.shadowColor = accent;
    ctx.shadowBlur = emphasized ? 16 : 8;
    ctx.fillStyle = "rgba(7, 19, 28, 0.96)";
    ctx.strokeStyle = accent;
    ctx.lineWidth = emphasized ? 1.6 : 1.1;
    ctx.beginPath();
    ctx.moveTo(-13, -6.8);
    ctx.quadraticCurveTo(-7, -9.6, -1, -7.4);
    ctx.lineTo(-1, 7.6);
    ctx.quadraticCurveTo(-7, 5.6, -13, 7.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(13, -6.8);
    ctx.quadraticCurveTo(7, -9.6, 1, -7.4);
    ctx.lineTo(1, 7.6);
    ctx.quadraticCurveTo(7, 5.6, 13, 7.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = spine;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(0, -7.2);
    ctx.lineTo(0, 7.7);
    ctx.stroke();
    ctx.restore();
  }

  // 解谜石板的箭头/方块标记：箭头只表达目标朝向，不表示点击次数。
  function drawPuzzleSelectionRing(ctx, selected, radius) {
    if (!selected) return;
    const time = performance.now();
    ctx.beginPath();
    ctx.arc(0, 0, radius + Math.sin(time / 420) * 1.2, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(203, 154, 255, 0.8)";
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 4]);
    ctx.lineDashOffset = -time / 90;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.lineDashOffset = 0;
  }

  function drawPuzzleArrowHead(ctx, x, y, direction, length) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - direction * length, y - length * 0.72);
    ctx.moveTo(x, y);
    ctx.lineTo(x - direction * length, y + length * 0.72);
    ctx.stroke();
  }

  function drawPuzzleArrowGlyph(ctx, point, accent, emphasized, selected, scale, angleDeg, doubleHeaded) {
    const glyphScale = Number(scale) || 1;
    ctx.save();
    ctx.translate(point.x, point.y);
    ctx.scale(glyphScale, glyphScale);
    drawPuzzleSelectionRing(ctx, selected, 17.5);
    ctx.shadowColor = accent;
    ctx.shadowBlur = emphasized ? 16 : 8;
    ctx.fillStyle = "rgba(7, 19, 28, 0.94)";
    ctx.strokeStyle = accent;
    ctx.lineWidth = emphasized ? 1.7 : 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, 11.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.save();
    ctx.rotate((Number(angleDeg) || 0) * Math.PI / 180);
    ctx.strokeStyle = accent;
    ctx.fillStyle = accent;
    ctx.lineWidth = emphasized ? 2.4 : 2.0;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    const half = doubleHeaded ? 8.6 : 7.2;
    ctx.beginPath();
    ctx.moveTo(-half, 0);
    ctx.lineTo(half, 0);
    ctx.stroke();
    drawPuzzleArrowHead(ctx, half, 0, 1, 4.4);
    if (doubleHeaded) drawPuzzleArrowHead(ctx, -half, 0, -1, 4.4);
    ctx.restore();
    ctx.restore();
  }

  function drawPuzzleSquareGlyph(ctx, point, accent, emphasized, selected, scale) {
    const glyphScale = Number(scale) || 1;
    ctx.save();
    ctx.translate(point.x, point.y);
    ctx.scale(glyphScale, glyphScale);
    drawPuzzleSelectionRing(ctx, selected, 15);
    ctx.shadowColor = accent;
    ctx.shadowBlur = emphasized ? 14 : 7;
    ctx.fillStyle = "rgba(7, 19, 28, 0.92)";
    ctx.strokeStyle = accent;
    ctx.lineWidth = emphasized ? 1.7 : 1.2;
    ctx.beginPath();
    ctx.rect(-9, -9, 18, 18);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 0.58;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.rect(-4, -4, 8, 8);
    ctx.stroke();
    ctx.restore();
  }

  // 药剂谜题：细颈圆底烧瓶，液面与气泡同色，和书标/箱子标区分开。
  function drawPotionGlyph(ctx, point, accent, emphasized, selected) {
    ctx.save();
    ctx.translate(point.x, point.y);
    if (selected) {
      const time = performance.now();
      const pulse = 15.5 + Math.sin(time / 420) * 1.2;
      ctx.beginPath();
      ctx.arc(0, 1, pulse, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(169, 245, 198, 0.8)";
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 4]);
      ctx.lineDashOffset = -time / 90;
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.lineDashOffset = 0;
    }
    ctx.shadowColor = accent;
    ctx.shadowBlur = emphasized ? 14 : 7;
    ctx.strokeStyle = accent;
    ctx.lineWidth = emphasized ? 1.6 : 1.2;
    ctx.fillStyle = "rgba(9, 26, 20, 0.96)";
    // 瓶身：细颈 + 圆底
    ctx.beginPath();
    ctx.moveTo(-2.6, -9.4);
    ctx.lineTo(2.6, -9.4);
    ctx.lineTo(2.6, -5.4);
    ctx.quadraticCurveTo(7.2, -3.2, 7.2, 2.2);
    ctx.arc(0, 2.6, 7.2, 0, Math.PI);
    ctx.quadraticCurveTo(-7.2, -3.2, -2.6, -5.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    // 瓶塞
    ctx.fillStyle = accent;
    ctx.fillRect(-3.4, -11.6, 6.8, 2.6);
    // 液面与气泡
    ctx.strokeStyle = accent;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(-5.6, 1.2);
    ctx.quadraticCurveTo(0, -0.6, 5.6, 1.2);
    ctx.stroke();
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(-2.4, 4.2, 0.95, 0, Math.PI * 2);
    ctx.arc(2.2, 6.0, 0.75, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 任务链序号角标：深底细环 + 数字，环色跟随书标的强调色。
  function drawQuestStepBadge(ctx, node, point, accent, offsetX, offsetY, scale = 1) {
    const badge = node && node.bookMarkerBadge != null ? node.bookMarkerBadge : node && node.questStep;
    if (badge == null) return;
    const badgeScale = Number(scale) || 1;
    const x = point.x + (offsetX || 0);
    const y = point.y + (offsetY || 0);
    const emphasized = node === state.selected || node === state.hovered;
    const radius = (emphasized ? 9.5 : 8.5) * badgeScale;
    ctx.save();
    ctx.shadowColor = accent;
    ctx.shadowBlur = emphasized ? 10 : 4;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(16, 10, 24, 0.96)";
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = (emphasized ? 1.8 : 1.3) * badgeScale;
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#f2e8ff";
    ctx.font = `700 ${(emphasized ? 10.5 : 9.5) * badgeScale}px ${fontFamily()}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(Number(badge) === 0 ? "起" : String(badge), x, y + 0.5);
    ctx.restore();
  }

  // 任务触发 NPC 的书标：沿用 NPC 原本的青蓝色，不抢储藏点的金色。
  // 人工指定的书标（如科摩罗失散队友）可按 bookMarkerColor 换色，并用自定义标签标优先级。
  function drawQuestNpcBook(ctx, node, point) {
    const emphasized = node === state.selected || node === state.hovered;
    const accent = node.bookMarkerColor
      ? cacheMarkerAccent(node, emphasized)
      : (emphasized ? "#d8fff4" : "#9fe0c8");
    const markerScale = Number(node.bookMarkerScale) || 1;
    const badgeScale = node.bookMarkerBadgeScale != null ? (Number(node.bookMarkerBadgeScale) || markerScale) : markerScale;
    drawBookGlyph(ctx, point, accent, emphasized, node === state.selected, markerScale);
    const customLabel = localized(node.bookMarkerLabel);
    const minLabelScale = Number(node.bookMarkerLabelMinScale);
    const labelAllowed = node.bookMarkerNoLabel !== true
      && (!node.bookMarkerLabelOnlyEmphasized || emphasized)
      && (!(minLabelScale > 0) || state.scale >= minLabelScale);
    if (labelAllowed) {
      const labelDx = Number(node.labelDx) || 0;
      const labelDy = Number(node.labelDy) || 0;
      drawNodeLabel(ctx, {
        text: customLabel || entityName(node, "unknownName"),
        key: customLabel ? "" : entityTextKey(node),
        fallback: entityName(node, "unknownName"),
      }, point.x + labelDx, point.y + 20 * markerScale + labelDy, accent, emphasized);
    }
    drawQuestStepBadge(ctx, node, point, accent, 16 * badgeScale, -14 * badgeScale, badgeScale);
  }

  // 普通储藏点的原色：金黄为常规储藏点，红为需检定，蓝为解谜书，粉为隐藏。
  function cacheMarkerAccent(node, emphasized) {
    const hidden = node.hidden === true;
    const skillCheck = Boolean(node.skillCheck);
    const bookPuzzle = node.bookPuzzle === true;
    const potionPuzzle = node.potionPuzzle === true;
    // 解谜书标的显式颜色：绿=正确/要按，红=错误/别按。
    if (node.bookMarkerColor === "green") return emphasized ? "#a9f5c6" : "#63d68f";
    if (node.bookMarkerColor === "red") return emphasized ? "#ff9b90" : "#e05a54";
    // 剧情双线索引：红=守城、蓝=谈判。蓝色只在这一套剧情书标上使用，
    // 不复用 bookPuzzle，避免侧栏被标成“解谜书”。
    if (node.bookMarkerColor === "blue") return emphasized ? "#a6dcff" : "#5fb3e8";
    // 非步骤的备用书标（如“别拉”的拉杆）压成灰色，避免和真正要按的书标抢注意力。
    if (node.bookMarkerMuted === true) return emphasized ? "#b9c3c6" : "#7c8b90";
    return skillCheck ? (emphasized ? "#ff9b90" : "#e05a54")
      : potionPuzzle ? (emphasized ? "#a9f5c6" : "#63c98f")
        : bookPuzzle ? (emphasized ? "#a6dcff" : "#5fb3e8")
          : hidden ? "#dc96c5" : emphasized ? "#f0cf88" : "#d2aa62";
  }

  // 任务触发点、线索点和最终储藏点统一改成书标，共用同一套书页几何；
  // 颜色不抢原有分类语义：储藏点仍是黄色，NPC 等其它类型维持各自的颜色。
  function drawQuestBookCache(ctx, node, point) {
    const chain = window.KORONUS_ARCHAEOLOGY_CHAIN;
    const emphasized = node === state.selected || node === state.hovered;
    const accent = cacheMarkerAccent(node, emphasized);
    const finalBook = node.storyBook === true;
    const title = finalBook
      ? (localized(chain && chain.title) || entityName(node, "cache"))
      : entityName(node, "cache");
    const markerScale = Number(node.bookMarkerScale) || 1;
    const badgeScale = node.bookMarkerBadgeScale != null ? (Number(node.bookMarkerBadgeScale) || markerScale) : markerScale;
    if (node.bookMarkerIcon === "arrow") {
      drawPuzzleArrowGlyph(ctx, point, accent, emphasized, node === state.selected,
        markerScale, node.bookMarkerArrowAngle, node.bookMarkerArrowDouble === true);
    } else if (node.bookMarkerIcon === "square") {
      drawPuzzleSquareGlyph(ctx, point, accent, emphasized, node === state.selected, markerScale);
    } else {
      drawBookGlyph(ctx, point, accent, emphasized, node === state.selected, markerScale);
    }
    // 密集解谜书标（如陈列馆 6×4 石板）默认不显示长名字，放大到阈值后再显示；
    // 用短标签代替完整点位名，避免二十多个长句在画布上互相压住。
    const minLabelScale = Number(node.bookMarkerLabelMinScale);
    const onlyEmphasized = node.bookMarkerLabelOnlyEmphasized === true;
    const labelAllowed = node.bookMarkerNoLabel !== true
      && (!onlyEmphasized || emphasized)
      && (!(minLabelScale > 0) || state.scale >= minLabelScale);
    if (labelAllowed) {
      // 解谜链里几个书标挨得太近，允许单独把名字挪开，免得盖住邻居的书页和序号。
      const labelDx = Number(node.labelDx) || 0;
      const labelDy = Number(node.labelDy) || 0;
      const customLabel = localized(node.bookMarkerLabel);
      drawNodeLabel(ctx, {
        text: customLabel || title,
        key: customLabel ? "" : entityTextKey(node),
        fallback: customLabel || entityName(node, "cache"),
      }, point.x + labelDx, point.y + 20 * markerScale + labelDy, accent, emphasized);
    }
    // 挤在一起的解谜点位可以指定角标挂左边，避免两个号码叠在一起。
    drawQuestStepBadge(ctx, node, point, accent, (node.questBadgeSide === "left" ? -16 : 16) * badgeScale, -14 * badgeScale, badgeScale);
  }

  function drawCache(ctx, node, point) {
    // 任务书标：任务链上的触发点/线索点/最终点都走专用分支，不叠普通箱子的物品名。
    // bookMarker 用于不构成任务链、但需要书本图标的独立点位（如解谜拉杆）。
    if (node.bookMarker === true || node.storyBook === true || (node.questChainId && node.questStep && node.questMarker !== "cache")) {
      drawQuestBookCache(ctx, node, point);
      return;
    }
    const hidden = node.hidden === true;
    const skillCheck = Boolean(node.skillCheck);
    // Quest-puzzle volumes are tinted blue so they never read as ordinary gold
    // stashes or as the grey misc items.
    const bookPuzzle = node.bookPuzzle === true;
    // 药剂谜题：四个试剂瓶与合成台统一走绿色烧瓶标，强调色不与书标/箱标混用。
    const potionPuzzle = node.potionPuzzle === true;
    const emphasized = node === state.selected || node === state.hovered;
    const accent = cacheMarkerAccent(node, emphasized);
    const radius = hidden ? 9 : 8;
    ctx.save();
    ctx.shadowColor = accent;
    ctx.shadowBlur = emphasized ? 18 : 9;
    ctx.fillStyle = skillCheck ? "#3a1516" : potionPuzzle ? "#0d2419" : bookPuzzle ? "#10242e" : hidden ? "#321c30" : "#332a18";
    ctx.strokeStyle = accent;
    ctx.lineWidth = emphasized ? 2.2 : 1.5;
    if (hidden) ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.arc(point.x, point.y, radius + 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.shadowBlur = 0;
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.4;
    // Stashes with gear read as a sword; ordinary crates keep the old square.
    if (potionPuzzle) {
      // 烧瓶标自带瓶颈/液面，和储藏点方框区分。
      drawPotionGlyph(ctx, point, accent, emphasized, node === state.selected);
    } else if (node.questMarker !== "cache" && cacheItems(node).some(isEquipment)) {
      ctx.save();
      ctx.translate(point.x, point.y);
      ctx.rotate(-Math.PI / 4);
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.moveTo(0, -6.2);
      ctx.lineTo(1.7, -3.9);
      ctx.lineTo(1.7, 2.2);
      ctx.lineTo(-1.7, 2.2);
      ctx.lineTo(-1.7, -3.9);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(-4.5, 2.2, 9, 1.3);
      ctx.fillRect(-1.1, 3.5, 2.2, 2.5);
      ctx.beginPath();
      ctx.arc(0, 6.7, 1.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else {
      ctx.strokeRect(point.x - 4, point.y - 4, 8, 8);
      ctx.beginPath();
      ctx.moveTo(point.x - 2, point.y);
      ctx.lineTo(point.x + 2, point.y);
      ctx.stroke();
    }
    if (hidden) {
      ctx.font = `700 9px ${fontFamily()}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillStyle = accent;
      ctx.fillText(t("detected"), point.x, point.y - radius - 8);
    }
    ctx.restore();

    const ordered = previewItems(node);
    if (potionPuzzle && !ordered.length) {
      // 三个试剂瓶挤在同一张实验台上，常驻名字会互相压字；只在悬停/选中时出名字。
      if (emphasized) {
        drawLabel(ctx, [{
          text: entityName(node, "cache"),
          key: entityTextKey(node),
          fallback: entityName(node, "cache"),
          color: accent,
          weight: 500,
        }], point.x, point.y + radius + 10, accent, emphasized);
      }
      return;
    }
    // 书本谜题只看书名不知道放哪一格，标签首行直接写书架，不必点开详情。
    const lines = [];
    const shelf = bookPuzzle ? bookShelfName(node) : "";
    if (shelf) {
      lines.push({
        text: state.language === "zh" ? `→「${shelf}」书架` : `→ “${shelf}”`,
        color: accent,
        weight: 500,
      });
    }
    // 装备名用黄色常规体、杂物用灰色；首行不再特殊高亮。
    ordered.slice(0, shelf ? 1 : 2).forEach((item) => {
      const equipment = isEquipment(item);
      lines.push({
        text: `${equipment ? "◆" : "·"} ${itemName(item)}`,
        key: itemTextKey(item),
        fallback: itemName(item),
        color: equipment ? "#f0d08a" : "#93a5a8",
        weight: 400,
      });
    });
    const shown = shelf ? 1 : 2;
    if (ordered.length > shown) lines.push({ text: format("moreItems", { count: ordered.length - shown }), color: "#7d8f92", weight: 400 });
    drawLabel(ctx, lines, point.x, point.y + radius + 10, accent, emphasized);
    drawQuestStepBadge(ctx, node, point, node.questChainId && node.questStep ? accent : "#c08bff", -15, -14);
  }

  function drawMessage(ctx, message) {
    if (!message) return;
    ctx.save();
    ctx.font = `600 15px ${fontFamily()}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#c4d7dc";
    const maxWidth = Math.max(100, state.width - 64);
    ctx.fillText(truncateText(ctx, message, maxWidth), state.width / 2, state.height / 2, maxWidth);
    ctx.restore();
  }

  // ---------------------------------------------------------------------------
  // 门到门的连线层
  // 迷宫这类"一扇门在这头、落点在同一张图的另一头"的场景，路线不能焊进底图：
  // 这里按出入口节点成对画曲线 + 箭头，主路线（①②③）用青/红实线，其余真实
  // 通道用灰虚线。连线是把两扇门连起来的界面元素，光标悬停即可看清两侧是哪个门。
  // ---------------------------------------------------------------------------
  const CONNECTOR = {
    list: [],
    hovered: null,
    pointer: { x: 0, y: 0 },
    key: "",
  };
  const MAZE_AREA_ZH = {
    BlankV1: "空境·一",
    BlankV2: "空境·二",
    BlankV3: "空境·三",
    Graves: "墓园",
    Massacre: "屠戮地",
    Meeting: "会面地",
    Village: "村落",
    Camp: "营地",
    Totem: "图腾",
  };

  function rgba(hex, alpha) {
    const text = String(hex || "").replace("#", "");
    if (text.length !== 6) return `rgba(147, 165, 168, ${alpha})`;
    const value = parseInt(text, 16);
    return `rgba(${(value >> 16) & 255}, ${(value >> 8) & 255}, ${value & 255}, ${alpha})`;
  }

  function connectorBow(id, length) {
    let hash = 0;
    for (let index = 0; index < id.length; index += 1) hash = (hash * 31 + id.charCodeAt(index)) % 997;
    const sign = hash % 2 === 0 ? 1 : -1;
    // 弯度跟长度走：近门小弯，跨越大半张图的通道才给大弯，免得线堆成一条。
    return sign * Math.min(78, Math.max(16, length * 0.14 + (hash % 23)));
  }

  function connectorCurve(from, to, bow, t) {
    const midX = (from.x + to.x) / 2;
    const midY = (from.y + to.y) / 2;
    const nx = -(to.y - from.y);
    const ny = to.x - from.x;
    const span = Math.hypot(nx, ny) || 1;
    const cx = midX + (nx / span) * bow;
    const cy = midY + (ny / span) * bow;
    const back = 1 - t;
    return {
      x: back * back * from.x + 2 * back * t * cx + t * t * to.x,
      y: back * back * from.y + 2 * back * t * cy + t * t * to.y,
    };
  }

  // 同一张图里成对的出入口才算"同图通道"：出口 + 落点都在当前图层。
  function connectorLinksOf(entry) {
    const kind = state.current && state.current.kind;
    if (kind !== "map" && kind !== "story") return [];
    const nodes = mapNodesOf(entry).filter((node) => node && node.type === "entrance"
      && node.linkedNodeId && node.targetMapId === state.current.id);
    if (nodes.length < 2) return [];
    const byId = new Map();
    for (const node of nodes) byId.set(node.id, node);
    const links = [];
    const taken = new Set();
    for (const node of nodes) {
      if (!String(node.id).includes("-exit-")) continue;
      const target = byId.get(node.linkedNodeId);
      if (!target) continue;
      taken.add(node.id);
      taken.add(target.id);
      const route = node.routeName || "";
      const step = node.routeStep || 0;
      // 第一步从起点算：登陆区那扇门不当作出发点，箭头起点挂在「起点」标记上。
      const startNode = step > 0 && node.state === "enterzone"
        ? nodes.find((row) => /-start-landing$/.test(row.id))
        : null;
      links.push({
        id: node.id,
        from: node,
        to: target,
        viaStart: startNode || null,
        step,
        route,
        mainLine: node.mainLine === true,
        color: route.includes("前") ? "#62cad6" : route.includes("后") ? "#d8544a" : "#93a5a8",
      });
    }
    // 没有 -exit- 命名的图（将来别的同图通道）走 id 排序配对，避免重复画两次。
    if (!links.length) {
      for (const node of nodes) {
        if (taken.has(node.id)) continue;
        const target = byId.get(node.linkedNodeId);
        if (!target || taken.has(target.id)) continue;
        taken.add(node.id);
        taken.add(target.id);
        links.push({ id: node.id, from: node, to: target, step: 0, route: "", color: "#93a5a8" });
      }
    }
    return links;
  }

  function drawConnectors(ctx, entry) {
    CONNECTOR.list = [];
    const links = connectorLinksOf(entry);
    if (!links.length) return;
    const hoveredId = CONNECTOR.hovered ? CONNECTOR.hovered.id : "";
    // 主流程以外的通道默认收起来：全画出来会横穿整张图。悬停/选中某扇门时，
    // 才把属于这扇门的那条通道亮出来。
    const focus = state.hovered || state.selected;
    const touches = (link) => Boolean(focus) && (link.from === focus || link.to === focus);
    links.forEach((link) => {
      const from = pinPoint(link.viaStart || link.from);
      const to = pinPoint(link.to);
      const span = Math.hypot(to.x - from.x, to.y - from.y);
      if (span < 6) return;
      const bow = connectorBow(link.id, span);
      const active = link.id === hoveredId;
      // 编号流程 + 主线落地通道（登陆区→空境·一）始终画出来，其余通道悬停才亮
      const route = link.step > 0 || link.mainLine === true;
      const landingLink = link.step === 0 && link.mainLine === true;
      const tint = landingLink ? "#8fe3b0" : link.color;
      const touched = !route && !active && touches(link);
      if (!route && !active && !touches(link)) return;
      const samples = [];
      for (let step = 0; step <= 20; step += 1) samples.push(connectorCurve(from, to, bow, step / 20));
      CONNECTOR.list.push({ id: link.id, link, samples, span });

      ctx.save();
      ctx.lineCap = "round";
      ctx.beginPath();
      samples.forEach((point, index) => (index ? ctx.lineTo(point.x, point.y) : ctx.moveTo(point.x, point.y)));
      if (landingLink) {
        // 落地通道（登陆区 → 空境·X）是"你从哪儿下来"的既成事实，画淡一点、不抢主线
        ctx.setLineDash([8, 6]);
        ctx.strokeStyle = rgba(tint, active ? 0.95 : 0.6);
        ctx.lineWidth = active ? 2.6 : 1.6;
        if (active) {
          ctx.shadowColor = tint;
          ctx.shadowBlur = 12;
        }
      } else if (route) {
        ctx.strokeStyle = rgba(tint, active ? 1 : 0.88);
        ctx.lineWidth = active ? 3.6 : 2.2;
        if (active) {
          ctx.shadowColor = tint;
          ctx.shadowBlur = 16;
        }
      } else {
        ctx.setLineDash([5, 6]);
        ctx.strokeStyle = active ? "rgba(214, 228, 232, 0.95)"
          : touched ? "rgba(180, 200, 205, 0.7)" : "rgba(147, 165, 168, 0.24)";
        ctx.lineWidth = active ? 2.2 : touched ? 1.8 : 1.2;
      }
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.setLineDash([]);

      // 箭头落在门前而不是压在门图标上
      const head = connectorCurve(from, to, bow, 0.965);
      const tail = connectorCurve(from, to, bow, 0.9);
      const angle = Math.atan2(head.y - tail.y, head.x - tail.x);
      const size = route ? (active ? 11 : 9) : active ? 8 : 6;
      ctx.fillStyle = route ? rgba(tint, active ? 1 : 0.95)
        : active ? "#d6e4e8" : touched ? "rgba(190, 208, 212, 0.8)" : "rgba(147, 165, 168, 0.55)";
      ctx.beginPath();
      ctx.moveTo(head.x, head.y);
      ctx.lineTo(head.x - Math.cos(angle - 0.42) * size, head.y - Math.sin(angle - 0.42) * size);
      ctx.lineTo(head.x - Math.cos(angle + 0.42) * size, head.y - Math.sin(angle + 0.42) * size);
      ctx.closePath();
      ctx.fill();

      // 主路线步序：① ② ③ 就画在线上，一眼看出先走哪扇门
      if (link.step > 0) {
        const spot = connectorCurve(from, to, bow, 0.5);
        const radius = active ? 13 : 11;
        ctx.fillStyle = "#0b1114";
        ctx.strokeStyle = tint;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(spot.x, spot.y, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#f2f7f8";
        ctx.font = `700 ${active ? 15 : 13}px ${fontFamily()}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(String(link.step), spot.x, spot.y + 0.5);
      }
      ctx.restore();
    });
    // 换图/缩放后之前悬停的那条线可能已经不在本图，别把旧说明条留在屏幕上。
    if (CONNECTOR.hovered && !CONNECTOR.list.some((row) => row.id === CONNECTOR.hovered.id)) {
      CONNECTOR.hovered = null;
    }
  }

  // ---------- 书本解谜链的单向箭头 ----------
  // 同一张图上挂 questChainId + questStep 的书本标，按序号从小到大用单向箭头连起来：
  // 每一步只看得到"下一步往哪走"，箭头落在下一枚书本标之前，不压住图标。
  // 下水道（第四章）任务链：黄线 + 箭头改由顶层覆盖画布绘制，压在所有地图图层与界面元素之上。
  const QUEST_CHAIN_TOP_OVERLAY_MAP_IDS = new Set(["footfall-sewers-ch4"]);
  const QUEST_CHAIN_HOVER_RADIUS = 11;
  let questChainOverlayCanvas = null;
  let questChainHitSegments = [];
  let questChainHoverKey = null;
  let questChainHoverBound = false;

  function questChainUsesTopOverlay(entry) {
    return Boolean(state.current && state.current.kind === "map"
      && QUEST_CHAIN_TOP_OVERLAY_MAP_IDS.has(String(state.current.id || "")));
  }

  function questChainSceneRouteSvg() {
    return dom && dom.stage ? dom.stage.querySelector("svg.location-scene-routes") : null;
  }

  function syncQuestChainSceneRouteDim() {
    const svg = questChainSceneRouteSvg();
    if (svg) svg.classList.toggle("is-quest-hovering", Boolean(questChainHoverKey));
  }

  function resetQuestChainHover() {
    questChainHoverKey = null;
    syncQuestChainSceneRouteDim();
  }

  function drawQuestChainArrows(ctx, entry, options) {
    const topOverlay = Boolean(options && options.topOverlay);
    // 这张图的任务链不在主画布画，改由 draw() 末尾的顶层覆盖画布绘制，避免重影。
    if (questChainUsesTopOverlay(entry) && !topOverlay) return;
    if (topOverlay) questChainHitSegments = [];
    const sceneRouteHovered = topOverlay && Boolean(questChainSceneRouteSvg()?.classList.contains("is-hovering"));
    const groups = new Map();
    for (const node of mapNodesOf(entry)) {
      if (!node || !node.questChainId || node.questStep == null) continue;
      if (!finiteNumber(node.px) || !finiteNumber(node.py)) continue;
      if (!groups.has(node.questChainId)) groups.set(node.questChainId, []);
      groups.get(node.questChainId).push(node);
    }
    for (const rows of groups.values()) {
      if (rows.length < 2) continue;
      // 探索者手记那条链的点位分散在不同地图，这里只管同图成串的解谜链，别去动老图。
      const legacy = window.KORONUS_ARCHAEOLOGY_CHAIN;
      if (legacy && rows[0].questChainId === legacy.id) continue;
      rows.sort((a, b) => Number(a.questStep) - Number(b.questStep));
      const accent = topOverlay ? "#ffd84d" : cacheMarkerAccent(rows[0], false);
      for (let index = 1; index < rows.length; index += 1) {
        const from = pinPoint(rows[index - 1]);
        const to = pinPoint(rows[index]);
        const span = Math.hypot(to.x - from.x, to.y - from.y);
        if (span < 12) continue;
        const segmentKey = `${rows[index - 1].id}->${rows[index].id}`;
        const hovered = topOverlay && questChainHoverKey === segmentKey;
        // 悬停黄线时，其余黄线变暗；悬停红线时，全部黄线变暗。
        const dimmed = topOverlay && ((questChainHoverKey && !hovered)
          || (!questChainHoverKey && sceneRouteHovered));
        const bow = connectorBow(`quest-${rows[index - 1].id}`, span) * 0.55;
        const startT = 0.03;
        const endT = 0.88;
        ctx.save();
        ctx.lineCap = "round";
        const curvePoints = [];
        ctx.beginPath();
        for (let step = 0; step <= 18; step += 1) {
          const point = connectorCurve(from, to, bow, startT + (endT - startT) * (step / 18));
          curvePoints.push(point);
          if (step === 0) ctx.moveTo(point.x, point.y);
          else ctx.lineTo(point.x, point.y);
        }
        if (topOverlay) {
          // 深色描边垫底，黄线压在亮色或深色界面元素上都清楚；悬停时略加粗并发光。
          ctx.strokeStyle = dimmed ? "rgba(4, 10, 12, 0.18)" : "rgba(4, 10, 12, 0.55)";
          ctx.lineWidth = hovered ? 5.6 : 4.4;
          ctx.stroke();
          if (hovered) {
            ctx.shadowColor = "rgba(255, 226, 110, 0.9)";
            ctx.shadowBlur = 9;
          }
        }
        const lineAlpha = topOverlay ? (dimmed ? 0.25 : 0.98) : 0.8;
        ctx.strokeStyle = rgba(accent, lineAlpha);
        ctx.lineWidth = topOverlay ? (dimmed ? 2 : (hovered ? 3.6 : 2.6)) : 2.2;
        ctx.stroke();
        const head = connectorCurve(from, to, bow, endT);
        const tail = connectorCurve(from, to, bow, endT - 0.07);
        if (topOverlay) {
          const tipX = head.x + (head.x - tail.x) * 0.9;
          const tipY = head.y + (head.y - tail.y) * 0.9;
          questChainHitSegments.push({ key: segmentKey, points: curvePoints.concat([{ x: tipX, y: tipY }]) });
        }
        const arrowColor = rgba(accent, topOverlay ? 1 : 0.95);
        const arrowSize = topOverlay ? (hovered ? 13 : 11) : 10;
        if (dimmed) {
          ctx.save();
          ctx.globalAlpha = 0.25;
          sceneRouteArrow(ctx, head, Math.atan2(head.y - tail.y, head.x - tail.x), arrowColor, arrowSize);
          ctx.restore();
        } else {
          sceneRouteArrow(ctx, head, Math.atan2(head.y - tail.y, head.x - tail.x), arrowColor, arrowSize);
        }
        ctx.restore();
      }
    }
  }

  function clearQuestChainOverlay(resetHover) {
    if (resetHover) resetQuestChainHover();
    questChainHitSegments = [];
    if (!questChainOverlayCanvas) return;
    questChainOverlayCanvas.hidden = true;
    const overlayCtx = questChainOverlayCanvas.getContext("2d");
    if (overlayCtx) {
      overlayCtx.setTransform(1, 0, 0, 1, 0, 0);
      overlayCtx.clearRect(0, 0, questChainOverlayCanvas.width, questChainOverlayCanvas.height);
    }
  }

  function pointToSegmentDistance(px, py, ax, ay, bx, by) {
    const dx = bx - ax;
    const dy = by - ay;
    const lengthSq = dx * dx + dy * dy;
    let t = lengthSq ? ((px - ax) * dx + (py - ay) * dy) / lengthSq : 0;
    t = Math.max(0, Math.min(1, t));
    const cx = ax + dx * t;
    const cy = ay + dy * t;
    return Math.hypot(px - cx, py - cy);
  }

  function questChainHitTest(x, y) {
    let bestKey = null;
    let bestDistance = Infinity;
    for (const segment of questChainHitSegments) {
      const points = segment.points || [];
      for (let index = 1; index < points.length; index += 1) {
        const a = points[index - 1];
        const b = points[index];
        const distance = pointToSegmentDistance(x, y, a.x, a.y, b.x, b.y);
        if (distance < bestDistance) {
          bestDistance = distance;
          bestKey = segment.key;
        }
      }
    }
    return bestDistance <= QUEST_CHAIN_HOVER_RADIUS ? bestKey : null;
  }

  function setQuestChainHover(key) {
    const next = key || null;
    if (questChainHoverKey === next) return;
    questChainHoverKey = next;
    syncQuestChainSceneRouteDim();
    if (questChainOverlayCanvas && !questChainOverlayCanvas.hidden && state.current && state.current.entry) {
      drawQuestChainOverlay(state.current.entry);
    }
  }

  function updateQuestChainHoverFromPointer(event) {
    if (!questChainOverlayCanvas || questChainOverlayCanvas.hidden || !state.open
        || !dom || !dom.canvas || !dom.stage) {
      setQuestChainHover(null);
      return;
    }
    if ((state.pointers && state.pointers.size > 0) || state.gesture || state.zoomActive) {
      setQuestChainHover(null);
      return;
    }
    const target = event.target;
    // 悬停在红线路段上时交给红线悬停逻辑，黄线全部变暗；悬停在侧栏、面板、按钮等界面元素上不触发。
    if (target && target.closest && target.closest(".scene-route-segment")) {
      setQuestChainHover(null);
      return;
    }
    if (target !== dom.canvas) {
      setQuestChainHover(null);
      return;
    }
    const rect = dom.stage.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    if (x < 0 || y < 0 || x > rect.width || y > rect.height) {
      setQuestChainHover(null);
      return;
    }
    setQuestChainHover(questChainHitTest(x, y));
  }

  function ensureQuestChainOverlayCanvas() {
    if (questChainOverlayCanvas && questChainOverlayCanvas.isConnected) return questChainOverlayCanvas;
    const canvas = document.createElement("canvas");
    canvas.className = "location-quest-chain-overlay";
    canvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(canvas);
    questChainOverlayCanvas = canvas;
    if (!questChainHoverBound) {
      questChainHoverBound = true;
      document.addEventListener("pointermove", updateQuestChainHoverFromPointer, true);
      window.addEventListener("pointerout", (event) => {
        if (!event.relatedTarget) setQuestChainHover(null);
      }, true);
      window.addEventListener("blur", () => setQuestChainHover(null));
    }
    return canvas;
  }

  function drawQuestChainOverlay(entry) {
    if (!questChainUsesTopOverlay(entry)) {
      clearQuestChainOverlay(true);
      return;
    }
    if (!state.imageReady || !dom || !dom.stage) {
      clearQuestChainOverlay();
      return;
    }
    const rect = dom.stage.getBoundingClientRect();
    const width = Math.max(0, rect.width);
    const height = Math.max(0, rect.height);
    if (!width || !height) {
      clearQuestChainOverlay();
      return;
    }
    const canvas = ensureQuestChainOverlayCanvas();
    const dpr = state.dpr || 1;
    const pixelWidth = Math.max(1, Math.round(width * dpr));
    const pixelHeight = Math.max(1, Math.round(height * dpr));
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    canvas.style.left = `${rect.left}px`;
    canvas.style.top = `${rect.top}px`;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    canvas.hidden = false;
    syncQuestChainSceneRouteDim();
    const overlayCtx = canvas.getContext("2d");
    if (!overlayCtx) return;
    overlayCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    overlayCtx.clearRect(0, 0, width, height);
    drawQuestChainArrows(overlayCtx, entry, { topOverlay: true });
  }

  // ---------- 场景脚印路线 ----------
  // 墓穴的召唤：FootprintSnake_01+02、03、04、05 四段脚印，数据由
  // tools/build_crypt_route_data.py 从原场景坐标导出。路线在屏幕空间绘制，
  // 这样缩放时线宽和箭头大小保持稳定；颜色沿整条路线从起点到终点渐变。
  const SCENE_ROUTE_PALETTE = [
    [0.00, [85, 230, 255]],
    [0.28, [126, 231, 135]],
    [0.52, [242, 204, 96]],
    [0.76, [255, 159, 67]],
    [1.00, [255, 107, 107]],
  ];

  function sceneRouteColor(t, alpha, route) {
    const alphaValue = alpha === undefined ? 1 : alpha;
    if (route && Array.isArray(route.color) && route.color.length >= 3) {
      const rgb = route.color.slice(0, 3).map((value) => Math.round(Math.max(0, Math.min(255, Number(value) || 0))));
      return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alphaValue})`;
    }
    const clamped = Math.max(0, Math.min(1, Number(t) || 0));
    let lower = SCENE_ROUTE_PALETTE[0];
    let upper = SCENE_ROUTE_PALETTE[SCENE_ROUTE_PALETTE.length - 1];
    for (let index = 1; index < SCENE_ROUTE_PALETTE.length; index += 1) {
      if (clamped <= SCENE_ROUTE_PALETTE[index][0]) {
        lower = SCENE_ROUTE_PALETTE[index - 1];
        upper = SCENE_ROUTE_PALETTE[index];
        break;
      }
    }
    const span = upper[0] - lower[0] || 1;
    const k = (clamped - lower[0]) / span;
    const rgb = lower[1].map((value, index) => Math.round(value + (upper[1][index] - value) * k));
    return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alphaValue})`;
  }

  function sceneRouteArrow(ctx, point, angle, color, size) {
    const length = size || 9;
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    const nx = -dy;
    const ny = dx;
    const tipX = point.x + dx * length * 0.9;
    const tipY = point.y + dy * length * 0.9;
    const baseX = point.x - dx * length * 0.55;
    const baseY = point.y - dy * length * 0.55;
    const half = length * 0.62;
    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    ctx.lineTo(baseX + nx * half, baseY + ny * half);
    ctx.lineTo(baseX - nx * half, baseY - ny * half);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = "rgba(3, 9, 11, 0.9)";
    ctx.lineWidth = 1.8;
    ctx.stroke();
  }

  function sceneRoutePointAt(segment, fraction) {
    const total = segment.lengths.reduce((sum, value) => sum + value, 0);
    if (!total) return null;
    const target = total * fraction;
    let walked = 0;
    for (let index = 1; index < segment.pts.length; index += 1) {
      const distance = segment.lengths[index - 1];
      if (walked + distance >= target) {
        const k = (target - walked) / (distance || 1);
        const a = segment.pts[index - 1];
        const b = segment.pts[index];
        return {
          point: { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k },
          angle: Math.atan2(b.y - a.y, b.x - a.x),
        };
      }
      walked += distance;
    }
    const a = segment.pts[segment.pts.length - 2];
    const b = segment.pts[segment.pts.length - 1];
    return { point: b, angle: Math.atan2(b.y - a.y, b.x - a.x) };
  }

  function drawSceneRoute(ctx, entry) {
    const routes = window.KORONUS_SCENE_ROUTES;
    const route = routes && entry && entry.id ? routes[entry.id] : null;
    if (!route || !Array.isArray(route.segments) || !route.segments.length) return;
    if (!state.imageReady || !state.image || !state.imageWidth || !state.imageHeight) return;

    const prepared = [];
    let mapTotal = 0;
    for (const segment of route.segments) {
      const raw = Array.isArray(segment.points) ? segment.points : [];
      if (raw.length < 2) continue;
      const pts = raw.map((point) => screenPoint({ px: point[0], py: point[1] }));
      const lengths = [];
      let mapLength = 0;
      for (let index = 1; index < raw.length; index += 1) {
        const distance = Math.hypot(raw[index][0] - raw[index - 1][0], raw[index][1] - raw[index - 1][1]);
        lengths.push(distance);
        mapLength += distance;
      }
      prepared.push({
        kind: segment.kind === "link" ? "link" : "path",
        return: segment.return === true,
        pts,
        lengths,
        mapStart: mapTotal,
        mapLength,
      });
      mapTotal += mapLength;
    }
    if (!prepared.length || mapTotal <= 0) return;

    const imageWidth = state.imageWidth * state.scale;
    const imageHeight = state.imageHeight * state.scale;
    ctx.save();
    ctx.beginPath();
    ctx.rect(state.offsetX, state.offsetY, imageWidth, imageHeight);
    ctx.clip();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // 深色底边：底图本身是深绿，亮色线没有这层暗边时容易和墙线混在一起。
    // 虚线连接段也保持虚线底边，否则暗色底边会把虚线间隙填满，看起来像实线。
    // 路线线体已经改到 SVG 界面层，这一整段只在没有界面层时作为降级绘制。
    if (!state.sceneRouteUI) {
    for (const segment of prepared) {
      ctx.beginPath();
      segment.pts.forEach((point, index) => (index ? ctx.lineTo(point.x, point.y) : ctx.moveTo(point.x, point.y)));
      if (segment.kind === "link") {
        ctx.setLineDash(segment.return ? [2, 6] : [7, 7]);
        ctx.strokeStyle = segment.return ? "rgba(3, 9, 11, 0.3)" : "rgba(3, 9, 11, 0.45)";
        ctx.lineWidth = segment.return ? 1.3 : 2;
      } else {
        ctx.strokeStyle = "rgba(3, 9, 11, 0.62)";
        ctx.lineWidth = 3.2;
      }
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // 实线脚印段：逐小段换色，形成沿整条路线从起点到终点的渐变。
    for (const segment of prepared) {
      if (segment.kind === "link") continue;
      let walked = 0;
      for (let index = 1; index < segment.pts.length; index += 1) {
        const t = (segment.mapStart + walked + segment.lengths[index - 1] * 0.5) / mapTotal;
        ctx.strokeStyle = sceneRouteColor(t, 1, route);
        ctx.lineWidth = 1.73;
        ctx.beginPath();
        ctx.moveTo(segment.pts[index - 1].x, segment.pts[index - 1].y);
        ctx.lineTo(segment.pts[index].x, segment.pts[index].y);
        ctx.stroke();
        walked += segment.lengths[index - 1];
      }
    }

    // 段与段之间的走路段用虚线，明确它不是脚印本身。
    for (const segment of prepared) {
      if (segment.kind !== "link") continue;
      const t = (segment.mapStart + segment.mapLength * 0.5) / mapTotal;
      ctx.setLineDash(segment.return ? [2, 6] : [7, 7]);
      ctx.strokeStyle = segment.return ? "rgba(236, 238, 226, 0.62)" : sceneRouteColor(t, 0.78, route);
      ctx.lineWidth = segment.return ? 0.8 : 1.13;
      ctx.beginPath();
      segment.pts.forEach((point, index) => (index ? ctx.lineTo(point.x, point.y) : ctx.moveTo(point.x, point.y)));
      ctx.stroke();
      ctx.setLineDash([]);
    }
    }

    const markerPoints = (Array.isArray(route.markers) ? route.markers : []).map((marker) => ({
      marker,
      point: screenPoint({ px: marker.x, py: marker.y }),
    }));
    const nearMarker = (point, radius) => markerPoints.some((row) => (
      Math.hypot(row.point.x - point.x, row.point.y - point.y) < (radius || 18)
    ));

    // 实线路段默认在终点画一个箭头；巡逻路线标记 arrows: "both" 时两端各画一个，
// 表示敌人沿整条路线来回巡逻。
    if (!state.sceneRouteUI) {
      prepared.forEach((segment) => {
        if (segment.kind !== "path" || !segment.pts || segment.pts.length < 2) return;
        const a = segment.pts[segment.pts.length - 2];
        const b = segment.pts[segment.pts.length - 1];
        const t = (segment.mapStart + segment.mapLength) / mapTotal;
        const color = sceneRouteColor(t, 1, route);
        sceneRouteArrow(ctx, b, Math.atan2(b.y - a.y, b.x - a.x), color, 11);
        if (segment.arrows === "both") {
          const start = segment.pts[0];
          const next = segment.pts[1];
          sceneRouteArrow(ctx, start, Math.atan2(start.y - next.y, start.x - next.x), color, 11);
        }
      });
    }

    // 起点/终点与四段讯息标记。点位本身已有原生图标，编号徽标向外错开，
    // 否则原生眼睛图标会正好盖住 ①②③④。
    const stepColors = ["#55e6ff", "#f2cc60", "#ff9f43", "#ff6b6b"];
    for (const row of markerPoints) {
      const marker = row.marker;
      const point = row.point;
      const isStart = marker.kind === "start";
      const isEnd = marker.kind === "end";
      const color = isStart ? "#8fe3b0" : isEnd ? "#ff6b6b"
        : stepColors[Math.max(0, Math.min(stepColors.length - 1, Number(marker.n) - 1))];
      if (isStart) {
        ctx.beginPath();
        ctx.arc(point.x, point.y, 10, 0, Math.PI * 2);
        ctx.fillStyle = "#071013";
        ctx.fill();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.stroke();
        // 起点序号：原来只画一个空心圆，看不出这条路从哪起步。
        ctx.fillStyle = color;
        ctx.font = `700 11px ${fontFamily()}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("1", point.x, point.y + 0.5);
      } else {
        const badge = { x: point.x - 25, y: point.y - 25 };
        ctx.beginPath();
        ctx.moveTo(badge.x, badge.y);
        ctx.lineTo(point.x, point.y);
        ctx.strokeStyle = sceneRouteColor(0.5, 0.72, route);
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(badge.x, badge.y, 10, 0, Math.PI * 2);
        ctx.fillStyle = "#071013";
        ctx.fill();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.fillStyle = "#f5f0df";
        ctx.font = `700 12px ${fontFamily()}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(String(marker.n || ""), badge.x, badge.y + 0.5);
      }
      if (isStart || isEnd) {
        const label = localized(marker.label);
        if (label) {
          ctx.font = `600 12px ${fontFamily()}`;
          const width = ctx.measureText(label).width + 16;
          const boxX = point.x + 18;
          const boxY = point.y - 12;
          roundedRect(ctx, boxX, boxY, width, 24, 6);
          ctx.fillStyle = "rgba(4, 10, 12, 0.82)";
          ctx.fill();
          ctx.strokeStyle = color;
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.fillStyle = "#eef6f5";
          ctx.textAlign = "left";
          ctx.textBaseline = "middle";
          ctx.fillText(label, boxX + 8, boxY + 12.5);
        }
      }
    }
    ctx.restore();

    // 左下角小图例：说明这条渐变线是任务路线，不占地图点位区域。
    if (route.title) {
      const title = localized(route.title);
      if (title) {
        const isPatrol = route.variant === "patrol";
        const hint = isPatrol
          ? (state.language === "en" ? "Arrows at both ends = back-and-forth patrol" : "两端箭头 = 来回巡逻")
          : (state.language === "en" ? "Dotted = walk back" : "浅色虚线 = 原路返回");
        ctx.save();
        ctx.font = `600 11.5px ${fontFamily()}`;
        const titleWidth = ctx.measureText(title).width;
        ctx.font = `500 10.5px ${fontFamily()}`;
        const hintWidth = ctx.measureText(hint).width;
        const width = Math.min(state.width - 32, Math.max(titleWidth, hintWidth) + 92);
        const height = 44;
        const x = state.offsetX + 16;
        const y = state.offsetY + 16;
        roundedRect(ctx, x, y, width, height, 7);
        ctx.fillStyle = "rgba(5, 12, 14, 0.82)";
        ctx.fill();
        ctx.strokeStyle = "rgba(120, 160, 170, 0.35)";
        ctx.lineWidth = 1;
        ctx.stroke();
        const sampleColor = sceneRouteColor(0.5, 1, route);
        if (isPatrol) {
          ctx.strokeStyle = sampleColor;
        } else {
          const gradient = ctx.createLinearGradient(x + 10, 0, x + 52, 0);
          gradient.addColorStop(0, sceneRouteColor(0, 1, route));
          gradient.addColorStop(0.5, sceneRouteColor(0.5, 1, route));
          gradient.addColorStop(1, sceneRouteColor(1, 1, route));
          ctx.strokeStyle = gradient;
        }
        ctx.lineWidth = 3.4;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x + 10, y + 13);
        ctx.lineTo(x + 46, y + 13);
        ctx.stroke();
        sceneRouteArrow(ctx, { x: x + 50, y: y + 13 }, 0, sampleColor, 7);
        ctx.fillStyle = "#dfeae9";
        ctx.font = `600 11.5px ${fontFamily()}`;
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(title, x + 62, y + 13.5);
        if (!isPatrol) {
          ctx.setLineDash([2, 6]);
          ctx.strokeStyle = "rgba(236, 238, 226, 0.62)";
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(x + 10, y + 31);
          ctx.lineTo(x + 46, y + 31);
          ctx.stroke();
          ctx.setLineDash([]);
        }
        ctx.fillStyle = isPatrol ? "rgba(255, 190, 190, 0.9)" : "rgba(223, 234, 233, 0.82)";
        ctx.font = `500 10.5px ${fontFamily()}`;
        ctx.fillText(hint, x + 62, y + 31);
        ctx.restore();
      }
    }
  }

  const SVG_NS = "http://www.w3.org/2000/svg";

  function sceneRoutePathD(pts) {
    return pts.map((point, index) => `${index ? "L" : "M"}${point.x.toFixed(2)},${point.y.toFixed(2)}`).join(" ");
  }

  function sceneRouteArrowD(point, angle, size) {
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    const nx = -dy;
    const ny = dx;
    const tipX = point.x + dx * size * 0.9;
    const tipY = point.y + dy * size * 0.9;
    const baseX = point.x - dx * size * 0.55;
    const baseY = point.y - dy * size * 0.55;
    const half = size * 0.62;
    return `M${tipX.toFixed(2)},${tipY.toFixed(2)} L${(baseX + nx * half).toFixed(2)},${(baseY + ny * half).toFixed(2)} L${(baseX - nx * half).toFixed(2)},${(baseY - ny * half).toFixed(2)} Z`;
  }

  function prepareSceneRoute(route) {
    const prepared = [];
    let mapTotal = 0;
    for (const segment of route.segments) {
      const raw = Array.isArray(segment.points) ? segment.points : [];
      if (raw.length < 2) continue;
      const pts = raw.map((point) => screenPoint({ px: point[0], py: point[1] }));
      const lengths = [];
      const mapLengths = [];
      let mapLength = 0;
      for (let index = 1; index < raw.length; index += 1) {
        const mapDistance = Math.hypot(raw[index][0] - raw[index - 1][0], raw[index][1] - raw[index - 1][1]);
        mapLengths.push(mapDistance);
        mapLength += mapDistance;
        lengths.push(Math.hypot(pts[index].x - pts[index - 1].x, pts[index].y - pts[index - 1].y));
      }
      prepared.push({
        kind: segment.kind === "link" ? "link" : "path",
        return: segment.return === true,
        arrows: segment.arrows === "both" ? "both" : "end",
        pts,
        lengths,
        mapLengths,
        mapStart: mapTotal,
        mapLength,
      });
      mapTotal += mapLength;
    }
    return { prepared, mapTotal };
  }

  function sceneRouteSignature(route) {
    return (route.segments || []).map((segment) => `${segment.kind || "path"}:${(segment.points || []).length}:${segment.return ? 1 : 0}:${segment.arrows || "end"}`).join("|");
  }

  function syncSceneRouteStatus(view) {
    if (!view || !view.status) return;
    const active = state.sceneRouteIsolated != null && view.groups[state.sceneRouteIsolated];
    view.status.hidden = !active;
    if (!active) return;
    view.status.textContent = state.language === "en"
      ? "Other routes hidden · click the route again to restore"
      : "已隐藏其他路线 · 再次点击当前路线恢复";
    const imageWidth = state.imageWidth * state.scale;
    const imageHeight = state.imageHeight * state.scale;
    view.status.style.left = `${state.offsetX + imageWidth / 2}px`;
    view.status.style.top = `${state.offsetY + imageHeight - 60}px`;
    view.status.style.transform = "translateX(-50%)";
  }

  function setSceneRouteIsolation(index) {
    state.sceneRouteIsolated = Number.isInteger(index) ? index : null;
    if (sceneRouteView) {
      sceneRouteView.groups.forEach((row, groupIndex) => {
        const group = row.group;
        group.classList.toggle("is-hidden", state.sceneRouteIsolated != null && state.sceneRouteIsolated !== groupIndex);
        group.setAttribute("aria-pressed", String(state.sceneRouteIsolated === groupIndex));
      });
      syncSceneRouteStatus(sceneRouteView);
    }
    requestDraw();
  }

  function createSceneRouteView(route, entry) {
    if (sceneRouteHoverHandler) {
      document.removeEventListener("pointermove", sceneRouteHoverHandler, true);
      sceneRouteHoverHandler = null;
    }
    if (sceneRouteView) {
      sceneRouteView.svg?.remove();
      sceneRouteView.status?.remove();
      sceneRouteView = null;
    }
    const svg = document.createElementNS(SVG_NS, "svg");
    const isPatrol = route.variant === "patrol";
    svg.setAttribute("class", `location-scene-routes${isPatrol ? " is-patrol" : ""}`);
    svg.setAttribute("role", "group");
    svg.setAttribute("aria-label", isPatrol
      ? (state.language === "en" ? "Enemy patrol routes" : "敌人巡逻路线")
      : (state.language === "en" ? "Footprint route" : "脚印路线"));
    const defs = document.createElementNS(SVG_NS, "defs");
    const clip = document.createElementNS(SVG_NS, "clipPath");
    clip.setAttribute("id", "sceneRouteClip");
    clip.setAttribute("clipPathUnits", "userSpaceOnUse");
    const clipRect = document.createElementNS(SVG_NS, "rect");
    clip.append(clipRect);
    defs.append(clip);
    const content = document.createElementNS(SVG_NS, "g");
    content.setAttribute("clip-path", "url(#sceneRouteClip)");
    svg.append(defs, content);
    dom.stage.append(svg);

    const groups = [];
    route.segments.forEach((segment, index) => {
      const group = document.createElementNS(SVG_NS, "g");
      group.setAttribute("class", "scene-route-segment");
      group.dataset.index = String(index);
      group.setAttribute("tabindex", "0");
      group.setAttribute("role", "button");
      group.setAttribute("aria-label", isPatrol
        ? (state.language === "en" ? `Patrol segment ${index + 1}` : `巡逻路线第 ${index + 1} 段`)
        : (state.language === "en" ? `Route segment ${index + 1}` : `路线第 ${index + 1} 段`));

      const halo = document.createElementNS(SVG_NS, "path");
      halo.setAttribute("class", `scene-route-halo${segment.kind === "link" ? " is-link" : ""}${segment.return ? " is-return" : ""}`);
      group.append(halo);

      const colors = [];
      let linkPath = null;
      if (segment.kind === "link") {
        linkPath = document.createElementNS(SVG_NS, "path");
        linkPath.setAttribute("class", `scene-route-link${segment.return ? " is-return" : ""}`);
        group.append(linkPath);
      } else {
        const count = Math.max(0, (segment.points || []).length - 1);
        for (let part = 0; part < count; part += 1) {
          const path = document.createElementNS(SVG_NS, "path");
          path.setAttribute("class", "scene-route-color");
          colors.push(path);
          group.append(path);
        }
      }

      const arrows = document.createElementNS(SVG_NS, "g");
      arrows.setAttribute("class", "scene-route-arrows");
      group.append(arrows);

      const hit = document.createElementNS(SVG_NS, "path");
      hit.setAttribute("class", "scene-route-hit");
      hit.setAttribute("fill", "none");
      hit.setAttribute("stroke", "rgba(0, 0, 0, 0.001)");
      hit.setAttribute("stroke-width", "18");
      hit.setAttribute("stroke-linecap", "round");
      hit.setAttribute("stroke-linejoin", "round");
      const hitTitle = document.createElementNS(SVG_NS, "title");
      hitTitle.textContent = state.language === "en"
        ? "Hover to highlight · click to hide the other routes"
        : "悬停高亮 · 点击隐藏其他路线";
      hit.append(hitTitle);
      group.append(hit);

      const toggle = (event) => {
        event.preventDefault();
        event.stopPropagation();
        const groupIndex = Number(group.dataset.index);
        setSceneRouteIsolation(state.sceneRouteIsolated === groupIndex ? null : groupIndex);
      };
      // SVG 命中层上浏览器不一定会合成 click（拖动/指针捕获会吞掉），
      // 用 pointerup 作为主触发；键盘仍走 Enter/Space。
      group.addEventListener("pointerup", (event) => {
        if (event.button !== 0) return;
        toggle(event);
      });
      group.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") toggle(event);
      });

      content.append(group);
      groups.push({ group, halo, colors, linkPath, arrows, hit });
    });

    // 悬停判定放在舞台层：路线 SVG 是 pointer-events:none 的覆盖层，
    // 逐段绑 pointerenter/leave 一旦元素重排就会漏掉 leave，留下永久高亮。
    let hoveredGroup = null;
    const applyHover = (group) => {
      if (hoveredGroup === group) return;
      if (hoveredGroup) hoveredGroup.classList.remove("is-hovered");
      hoveredGroup = group;
      svg.classList.toggle("is-hovering", Boolean(group));
      if (group) group.classList.add("is-hovered");
      // 悬停/离开红线路段时，同步重绘顶层黄线：红线悬停时其余黄线一并变暗。
      if (questChainOverlayCanvas && !questChainOverlayCanvas.hidden && state.current && state.current.entry) {
        drawQuestChainOverlay(state.current.entry);
      }
    };
    // 用捕获阶段挂在 document 上：路线层本身 pointer-events:none，绑在段或舞台
    // 上都可能在元素重建后漏掉离开事件，表现就是“悬停后永久高亮”。
    sceneRouteHoverHandler = (event) => {
      if (!sceneRouteView || sceneRouteView.svg !== svg) return;
      let node = event.target;
      while (node && node !== svg) {
        if (node.classList && node.classList.contains("scene-route-segment")) break;
        node = node.parentNode;
      }
      applyHover(node && node !== svg ? node : null);
    };
    document.addEventListener("pointermove", sceneRouteHoverHandler, true);

    const status = document.createElement("div");
    status.className = "scene-route-status";
    status.hidden = true;
    dom.stage.append(status);

    sceneRouteView = {
      routeId: entry.id,
      signature: sceneRouteSignature(route),
      svg,
      content,
      clipRect,
      groups,
      status,
    };
    state.sceneRouteUI = true;
    state.sceneRouteIsolated = null;
    return sceneRouteView;
  }

  function updateSceneRouteArrows(group, segment, mapTotal, route) {
    const layer = group.arrows;
    const spots = [];
    // 实线路段默认在终点画一个箭头；arrows === "both" 时在起点和终点各画一个，
// 用于表示来回巡逻的路线。
    if (segment.kind === "path" && segment.pts && segment.pts.length > 1) {
      const t = (segment.mapStart + segment.mapLength) / mapTotal;
      const color = sceneRouteColor(t, 1, route);
      const end = segment.pts[segment.pts.length - 1];
      const beforeEnd = segment.pts[segment.pts.length - 2];
      spots.push({
        point: end,
        angle: Math.atan2(end.y - beforeEnd.y, end.x - beforeEnd.x),
        color,
        size: segment.kind === "link" ? 9 : 11,
      });
      if (segment.arrows === "both") {
        const start = segment.pts[0];
        const afterStart = segment.pts[1];
        spots.push({
          point: start,
          angle: Math.atan2(start.y - afterStart.y, start.x - afterStart.x),
          color,
          size: segment.kind === "link" ? 9 : 11,
        });
      }
    }

    while (layer.childElementCount < spots.length) {
      const arrow = document.createElementNS(SVG_NS, "path");
      arrow.setAttribute("class", "scene-route-arrow");
      layer.append(arrow);
    }
    Array.from(layer.children).forEach((arrow, index) => {
      if (index >= spots.length) {
        arrow.style.display = "none";
        return;
      }
      const spot = spots[index];
      arrow.style.display = "";
      arrow.setAttribute("d", sceneRouteArrowD(spot.point, spot.angle, spot.size));
      arrow.setAttribute("fill", spot.color);
    });
  }

  function hideSceneRouteView() {
    if (sceneRouteHoverHandler) {
      document.removeEventListener("pointermove", sceneRouteHoverHandler, true);
      sceneRouteHoverHandler = null;
    }
    if (sceneRouteView) {
      // SVG 元素不支持 HTML 的 hidden 属性，必须用 display 才能真正隐藏，
      // 否则切到没有路线/别的地图时，旧线条会一直留在画布上。
      sceneRouteView.svg.style.display = "none";
      sceneRouteView.status.style.display = "none";
    }
    // 兜底：清掉历史遗留、未登记在 sceneRouteView 上的孤立路线节点。
    const svgNodes = dom.stage ? dom.stage.querySelectorAll("svg.location-scene-routes") : [];
    svgNodes.forEach((node) => {
      if (!sceneRouteView || node !== sceneRouteView.svg) node.remove();
    });
    const statusNodes = dom.stage ? dom.stage.querySelectorAll(".scene-route-status") : [];
    statusNodes.forEach((node) => {
      if (!sceneRouteView || node !== sceneRouteView.status) node.remove();
    });
  }

  function updateSceneRouteView(entry) {
    if (!state.sceneRouteUI) return;
    const routes = window.KORONUS_SCENE_ROUTES;
    const route = routes && entry && entry.id ? routes[entry.id] : null;
    if (!route || !Array.isArray(route.segments) || !route.segments.length
      || !state.imageReady || !state.imageWidth || !state.imageHeight) {
      hideSceneRouteView();
      if (!route) state.sceneRouteIsolated = null;
      return;
    }

    const { prepared, mapTotal } = prepareSceneRoute(route);
    if (!prepared.length || mapTotal <= 0) {
      hideSceneRouteView();
      return;
    }
    if (!sceneRouteView || !sceneRouteView.svg.isConnected
      || sceneRouteView.routeId !== entry.id
      || sceneRouteView.signature !== sceneRouteSignature(route)
      || sceneRouteView.groups.length !== prepared.length) {
      createSceneRouteView(route, entry);
    }
    const view = sceneRouteView;
    view.svg.style.display = "";
    const imageWidth = state.imageWidth * state.scale;
    const imageHeight = state.imageHeight * state.scale;
    view.clipRect.setAttribute("x", String(state.offsetX));
    view.clipRect.setAttribute("y", String(state.offsetY));
    view.clipRect.setAttribute("width", String(imageWidth));
    view.clipRect.setAttribute("height", String(imageHeight));

    prepared.forEach((segment, index) => {
      const row = view.groups[index];
      if (!row) return;
      const d = sceneRoutePathD(segment.pts);
      row.halo.setAttribute("d", d);
      row.hit.setAttribute("d", d);
      if (segment.kind === "link") {
        const t = (segment.mapStart + segment.mapLength * 0.5) / mapTotal;
        row.linkPath.setAttribute("d", d);
        row.linkPath.setAttribute("stroke", segment.return ? "rgba(236, 238, 226, 0.62)" : sceneRouteColor(t, 0.78, route));
      } else {
        let walked = 0;
        row.colors.forEach((path, part) => {
          const a = segment.pts[part];
          const b = segment.pts[part + 1];
          if (!a || !b) {
            path.style.display = "none";
            return;
          }
          path.style.display = "";
          path.setAttribute("d", `M${a.x.toFixed(2)},${a.y.toFixed(2)} L${b.x.toFixed(2)},${b.y.toFixed(2)}`);
          const t = (segment.mapStart + walked + segment.mapLengths[part] * 0.5) / mapTotal;
          path.setAttribute("stroke", sceneRouteColor(t, 1, route));
          walked += segment.mapLengths[part];
        });
      }
      updateSceneRouteArrows(row, segment, mapTotal, route);
      const isolated = state.sceneRouteIsolated;
      row.group.classList.toggle("is-hidden", isolated != null && isolated !== index);
      row.group.setAttribute("aria-pressed", String(isolated === index));
    });
    syncSceneRouteStatus(view);
  }

  // 亡者行军（ProcessionalGlobalMap）在原生场景里本来就是「节点 + 航线」的星图：  // 97 条 ProcessionalMapRouteView 把 58 个点位连成一张可航行的网。命名的
  // 航线对象形如 "PR: DangerZone17 <--> SpaceCombat02"，所以这里按场景里的
  // NodeA/NodeB 直接连，线型沿用主星图的暖金色细线，不加箭头。
  function drawStarRoutes(ctx, entry) {
    const routes = entry && Array.isArray(entry.routes) ? entry.routes : null;
    if (!routes || !routes.length) return;
    const lookup = new Map();
    for (const node of nodesOf(entry)) lookup.set(node.id, node);
    const focus = state.hovered || state.selected;
    ctx.save();
    ctx.lineCap = "round";
    for (const pair of routes) {
      if (!Array.isArray(pair) || pair.length < 2) continue;
      const a = lookup.get(pair[0]);
      const b = lookup.get(pair[1]);
      if (!a || !b) continue;
      if (!nodeVisibleOnMap(a) || !nodeVisibleOnMap(b)) continue;
      const from = pinPoint(a);
      const to = pinPoint(b);
      if (!Number.isFinite(from.x) || !Number.isFinite(to.x)) continue;
      if (Math.hypot(to.x - from.x, to.y - from.y) < 4) continue;
      const active = Boolean(focus) && (a === focus || b === focus);
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      if (active) {
        ctx.strokeStyle = "rgba(242, 205, 126, 0.92)";
        ctx.lineWidth = 1.8;
        ctx.shadowColor = "rgba(242, 205, 126, 0.55)";
        ctx.shadowBlur = 8;
      } else {
        ctx.strokeStyle = "rgba(202, 166, 91, 0.31)";
        ctx.lineWidth = 0.95;
        ctx.shadowColor = "rgba(160, 124, 57, 0.24)";
        ctx.shadowBlur = 3;
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  // ---------- 亡者行军·剧情执行线 ----------
  // 数据来自 assets/data/dlc4-story-layer.js：一条 stop 一个执行节点，
  // 同一节点重复到访只共用一枚书标；界面只给主线任务名加序号。
  function dlc4StoryData() {
    return window.KORONUS_DLC4_STORY || null;
  }

  function dlc4StoryVisible(entry) {
    return Boolean(dlc4StoryData() && entry && state.current
      && state.current.kind === "system" && state.current.id === "dlc4");
  }

  function dlc4StoryRows(entry) {
    const data = dlc4StoryData();
    if (!data || !dlc4StoryVisible(entry)) return [];
    const byId = new Map(mapNodesOf(entry).map((node) => [node.id, node]));
    const visits = new Map();
    const rows = [];
    // 任务序号按整条执行线预先去重编号，不随图层显隐或点位可见性跳号。
    const taskNumbers = new Map();
    let taskSeq = 0;
    (Array.isArray(data.stops) ? data.stops : []).forEach((stop) => {
      const ally = stop.kind === "se" || stop.kind === "ee";
      if (ally) return;
      const taskKey = dlc4StoryLabel(stop) || stop.nodeId;
      if (!taskNumbers.has(taskKey)) taskNumbers.set(taskKey, (taskSeq += 1));
    });
    let mainSeq = 0;
    (Array.isArray(data.stops) ? data.stops : []).forEach((stop, index) => {
      const node = byId.get(stop.nodeId);
      if (!node || !nodeVisibleOnMap(node)) return;
      const visit = visits.get(stop.nodeId) || 0;
      visits.set(stop.nodeId, visit + 1);
      // 队友事件（SE/EE）不占主线序号，主线从 1 开始顺延。
      const ally = stop.kind === "se" || stop.kind === "ee";
      let seq = null;
      let taskOrder = null;
      if (!ally) {
        mainSeq += 1;
        const taskKey = dlc4StoryLabel(stop) || stop.nodeId;
        seq = mainSeq;
        taskOrder = taskNumbers.get(taskKey);
      }
      rows.push({ stop, node, order: index + 1, seq, taskSeq: taskOrder, ally, visit });
    });
    return rows;
  }

  function dlc4StoryGroups(entry) {
    const groups = new Map();
    dlc4StoryRows(entry).forEach((row) => {
      let group = groups.get(row.node.id);
      if (!group) {
        group = { node: row.node, rows: [] };
        groups.set(row.node.id, group);
      }
      group.rows.push(row);
    });
    groups.forEach((group) => group.rows.sort((a, b) => a.order - b.order));
    return [...groups.values()];
  }

  function dlc4StoryLabel(stop) {
    const source = stop && (stop.task || stop.title);
    const value = source && (state.language === "en" ? source.en || source.zh : source.zh || source.en);
    return value || "";
  }

  function dlc4StoryNote(stop) {
    const value = stop && stop.note && (state.language === "en" ? stop.note.en || stop.note.zh : stop.note.zh || stop.note.en);
    return value || "";
  }

  // 未探索时星图只给"未知星站的残骸"这类占位名，探索后才露出真名。
  // 真名放在原名后的括号里；与原名重复的尾缀（如"星站的残骸"）只保留差异部分。
  function dlc4RevealedName(node) {
    const table = window.KORONUS_DLC4_REVEALED;
    if (!table || !node || !node.id) return "";
    const row = table[node.id];
    if (!row) return "";
    return state.language === "en" ? row.en || row.zh || "" : row.zh || row.en || "";
  }

  function dlc4PlaceName(node) {
    const base = entityName(node, "unknownName");
    const real = dlc4RevealedName(node);
    if (!base || !real || real === base) return base;
    let diff = real;
    const max = Math.min(base.length, real.length) - 1;
    for (let size = max; size >= 2; size -= 1) {
      if (base.slice(-size) === real.slice(-size)) {
        diff = real.slice(0, real.length - size);
        break;
      }
    }
    if (!diff) return base;
    return `${base}（${diff}）`;
  }

  // 队友事件（SE / EE）走粉色，且不参与连线。
  function dlc4IsAlly(row) {
    const kind = row && row.stop && row.stop.kind;
    return kind === "se" || kind === "ee";
  }

  // 书标统一紫色（主线原先的红色已按需求并入紫色）。
  function dlc4StoryAccent(ally) {
    return "#c08bff";
  }

  // 亡者行军点位配色：队友紫 > 降落/主线红 > 调查蓝 > 普通灰白。
  // story 行先判断，避免主线书标又被降落/调查颜色覆盖。
  let dlc4ToneCache = { key: "", byId: new Map() };
  function dlc4StoryTone(node) {
    const entry = state.current && state.current.entry;
    if (!node || !dlc4StoryVisible(entry)) return "";
    const key = `${entry.id}|${state.language}`;
    if (dlc4ToneCache.key !== key) {
      const byId = new Map();
      dlc4StoryGroups(entry).forEach((group) => {
        byId.set(group.node.id, group.rows.every(dlc4IsAlly) ? "ally" : "main");
      });
      dlc4ToneCache = { key, byId };
    }
    return dlc4ToneCache.byId.get(node.id) || "";
  }

  function dlc4NodeTone(node) {
    if (!node || !state.current || state.current.id !== "dlc4") return null;
    const story = dlc4StoryTone(node);
    if (story === "ally") {
      return { color: "#c08bff", label: "#e0c6ff", ring: "rgba(203, 154, 255, 0.85)", kind: "ally" };
    }
    if (story === "main" || nodeChoices(node).length) {
      return { color: "#ff5a5a", label: "#ffb0a3", ring: "rgba(255, 110, 96, 0.85)", kind: "red" };
    }
    if (isInvestigateNode(node)) {
      return { color: "#4aa8ff", label: "#96c9ff", ring: "rgba(74, 168, 255, 0.88)", kind: "investigate" };
    }
    return { color: "#c9d3d6", label: "#dbe4e6", ring: "rgba(201, 211, 214, 0.72)", kind: "plain" };
  }

  // 筛选按「主属性」判断：主线始终保留，队友书标由「队友任务」单独控制；
  // 可降落点位不再设开关，一律显示；其余点位命中调查或「什么也没有」才显示。
  function dlc4NodePassesFilter(node) {
    if (!node) return true;
    const filters = state.dlc4Filters || new Set();
    if (filters.size === 3) return true;
    const story = dlc4StoryTone(node);
    if (story === "main") return true;
    if (story === "ally") return filters.has("ally");
    const landing = nodeChoices(node).length > 0;
    const investigate = isInvestigateNode(node);
    if (landing) return true;
    if (investigate) return filters.has("investigate");
    return filters.has("plain");
  }

  function dlc4VisibleStoryGroups(entry) {
    return dlc4StoryGroups(entry).filter((group) => {
      const ally = group.rows.every(dlc4IsAlly);
      return !ally || (state.dlc4Filters || new Set()).has("ally");
    });
  }

  // 箭头终点不能停在书页中心：书页有 26×15 的外形，下面还有地点名。
  // 按来线方向求到书页外框的距离，再把箭头尖收到框外，避免箭头被书页盖住。
  function storyBookClearance(ux, uy) {
    const halfW = 16.5;
    const top = 10.5;
    const bottom = 10.5;
    const tx = Math.abs(ux) > 1e-6 ? halfW / Math.abs(ux) : Infinity;
    const ty = Math.abs(uy) > 1e-6 ? (uy < 0 ? top : bottom) / Math.abs(uy) : Infinity;
    return Math.min(tx, ty);
  }

  function drawStoryArrow(ctx, from, to) {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const distance = Math.hypot(dx, dy);
    if (distance < 26) return null;
    const ux = dx / distance;
    const uy = dy / distance;
    const clearance = storyBookClearance(ux, uy) + 5;
    const tipX = to.x - ux * clearance;
    const tipY = to.y - uy * clearance;
    const baseX = tipX - ux * 9;
    const baseY = tipY - uy * 9;
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(baseX, baseY);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    ctx.lineTo(baseX - uy * 4.6, baseY + ux * 4.6);
    ctx.lineTo(baseX + uy * 4.6, baseY - ux * 4.6);
    ctx.closePath();
    ctx.fill();
    return { from, to };
  }

  // 出线点按目标方向挑边，永远躲开书标下方的地点名。
  function storyArrowStart(point, target) {
    const dx = target.x - point.x;
    const dy = target.y - point.y;
    if (Math.abs(dx) >= Math.abs(dy) * 1.15) return { x: point.x + Math.sign(dx) * 15, y: point.y };
    if (dy > 0) return { x: point.x, y: point.y + 14 };
    return { x: point.x, y: point.y - 11 };
  }

  // 选中节点的流动虚线：星球、储藏点、NPC、门、陷阱等共用同一套节奏。
  // 书标在 drawBookGlyph 内画自己的紫色圈，这里不再叠加。
  function drawNodeSelectionRing(ctx, point, radius = 18, color = "rgba(130, 231, 255, 0.82)") {
    const time = performance.now();
    const pulse = radius + Math.sin(time / 420) * 1.6;
    ctx.save();
    ctx.beginPath();
    ctx.arc(point.x, point.y, pulse, 0, Math.PI * 2);
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 4]);
    ctx.lineDashOffset = -time / 90;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.lineDashOffset = 0;
    ctx.restore();
  }

  function usesBookSelectionRing(node) {
    return Boolean(node && (node.bookMarker === true || node.storyBook === true || node.questTrigger === true
      || (node.questChainId && node.questStep != null)));
  }

  function selectionRingColor(node) {
    if (state.current && state.current.id === "dlc4") {
      const tone = dlc4NodeTone(node);
      if (tone) return tone.ring;
    }
    if (node.type === "enemy") return "rgba(255, 184, 168, 0.9)";
    if (node.type === "banter") return "rgba(169, 228, 255, 0.95)";
    if (node.type === "npc") return "rgba(159, 224, 200, 0.9)";
    if (node.type === "planet") return "rgba(242, 212, 147, 0.88)";
    if (node.type === "cache" || node.type === "loot") return cacheMarkerAccent(node, true);
    if (node.type === "point") return "rgba(242, 212, 147, 0.88)";
    if (node.type === "trap" || node.type === "mechanism"
        || node.type === "door" || node.type === "skilldoor") return "rgba(255, 226, 168, 0.9)";
    return "rgba(130, 231, 255, 0.82)";
  }

  function selectionRingRadius(node) {
    if (node.type === "planet") {
      return 8 + (Math.abs(String(node.id).length * 7 + Math.round(Number(node.px) || 0)) % 4) + 7;
    }
    if (node.type === "enemy") return 16;
    if (node.type === "banter") return 19;
    if (node.type === "start") return 20;
    if (node.type === "npc") return 18;
    if (node.type === "cache" || node.type === "loot") return 16;
    return 18;
  }

  // 主线书标优先显示任务名；同一点位有多个主线任务时并列显示。
  // 队友事件不参与这条替换，仍用地点名。任务序号走独立角标，不塞进文本。
  function dlc4StoryTaskLabel(group) {
    const tasks = [];
    (group.rows || [])
      .filter((row) => !dlc4IsAlly(row))
      .forEach((row) => {
        const task = dlc4StoryLabel(row.stop);
        if (task && !tasks.includes(task)) tasks.push(task);
      });
    return tasks.join(" / ");
  }

  // 主线任务序号：同一任务在多个点位出现时共用一个号，队友支线不返回。
  function dlc4StoryTaskNumbers(group) {
    const numbers = [];
    (group.rows || [])
      .filter((row) => !dlc4IsAlly(row))
      .forEach((row) => {
        const number = row.taskSeq == null ? row.seq : row.taskSeq;
        if (number != null && !numbers.includes(number)) numbers.push(number);
      });
    return numbers;
  }

  // 书形标点替代星球图标：一本书 + 正下方任务名；无任务名时退回地点名。
  function drawStoryBook(ctx, group) {
    const point = pinPoint(group.node);
    const ally = group.rows.every(dlc4IsAlly);
    const accent = dlc4StoryAccent(ally);
    const emphasized = group.node === state.selected || group.node === state.hovered;
    drawBookGlyph(ctx, point, accent, emphasized, group.node === state.selected);

    // 主线任务序号做成独立带圈角标，贴在书标上方；队友支线不画。
    const numbers = dlc4StoryTaskNumbers(group);
    numbers.forEach((number, index) => {
      const offsetX = numbers.length === 1 ? 16 : (index - (numbers.length - 1) / 2) * 18;
      drawStoryTaskNumber(ctx, number, point.x + offsetX, point.y - 14, accent, emphasized);
    });

    const task = dlc4StoryTaskLabel(group);
    const label = task || dlc4PlaceName(group.node);
    drawNodeLabel(ctx, {
      text: label,
      key: task ? "" : entityTextKey(group.node),
      fallback: task || entityName(group.node, "unknownName"),
    }, point.x, point.y + 20, accent, emphasized);
  }

  // 书标的任务序号角标：深底细环 + 数字，环色跟随主线书标的强调色。
  function drawStoryTaskNumber(ctx, number, x, y, accent, emphasized) {
    const radius = emphasized ? 9 : 8;
    ctx.save();
    ctx.shadowColor = accent;
    ctx.shadowBlur = emphasized ? 10 : 4;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(16, 10, 24, 0.96)";
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = emphasized ? 1.8 : 1.3;
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#f2e8ff";
    ctx.font = `700 ${emphasized ? 10 : 9}px ${fontFamily()}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(number), x, y + 0.5);
    ctx.restore();
  }

  function drawDlc4StoryLayer(ctx, entry) {
    state.storyArrows = [];
    if (!state.storyLayer) {
      state.storyArrowHoverKey = "";
      state.storyArrowTarget = null;
      state.storyArrowSeq = null;
      return;
    }
    const groups = dlc4VisibleStoryGroups(entry);
    if (!groups.length) return;
    // 只有主线按顺序连线并带单向箭头；队友事件不连线。
    const mains = dlc4StoryRows(entry).filter((row) => !dlc4IsAlly(row));
    ctx.save();
    ctx.lineCap = "round";
    for (let i = 1; i < mains.length; i++) {
      const from = mains[i - 1];
      const to = mains[i];
      if (from.node === to.node) continue;
      const endPoint = pinPoint(to.node);
      const startPoint = storyArrowStart(pinPoint(from.node), endPoint);
      const arrowKey = `${Math.round(startPoint.x)},${Math.round(startPoint.y)}->${to.node.id}`;
      const hovered = state.storyArrowHoverKey === arrowKey;
      ctx.strokeStyle = hovered ? "rgba(228, 205, 255, 0.98)" : "rgba(192, 139, 255, 0.62)";
      ctx.fillStyle = hovered ? "rgba(236, 220, 255, 1)" : "rgba(206, 168, 255, 0.92)";
      ctx.lineWidth = hovered ? 2.4 : 1.4;
      ctx.shadowColor = hovered ? "rgba(198, 160, 255, 0.8)" : "rgba(150, 100, 255, 0.45)";
      ctx.shadowBlur = hovered ? 16 : 8;
      const drawn = drawStoryArrow(ctx, startPoint, endPoint);
      if (drawn) state.storyArrows.push({ from: drawn.from, to: drawn.to, node: to.node, seq: to.seq });
    }
    ctx.restore();
    groups.forEach((group) => drawStoryBook(ctx, group));
  }

  function connectorHitTest(point) {
    if (!CONNECTOR.list.length) return null;
    let best = null;
    let bestDistance = Infinity;
    for (const row of CONNECTOR.list) {
      if (!nodeVisibleOnMap(row.link.from) || !nodeVisibleOnMap(row.link.to)) continue;
      const limit = row.link.step > 0 ? 8 : 6;
      for (const sample of row.samples) {
        const distance = Math.hypot(point.x - sample.x, point.y - sample.y);
        if (distance <= limit && distance < bestDistance) {
          best = row;
          bestDistance = distance;
        }
      }
    }
    return best;
  }

  function connectorAreaOf(node) {
    const code = node.mazeArea || "";
    return MAZE_AREA_ZH[code] || code || "";
  }

  // 悬停连线时的说明条：两侧出入口各一行，跟着光标走。
  function drawConnectorTip(ctx) {
    const row = CONNECTOR.hovered;
    if (!row) return;
    const ends = row.link.viaStart ? [row.link.viaStart, row.link.to] : [row.link.from, row.link.to];
    const lines = ends.map((node, index) => {
      const area = connectorAreaOf(node);
      const name = entityName(node, "unknownName");
      const note = index === 0 ? (row.link.viaStart ? "起点" : "出发门") : "落点门";
      return `${note}　${area ? `${area} · ` : ""}${name}`;
    });
    const tag = row.link.step > 0
      ? `${row.link.route}　第 ${row.link.step} 步`
      : row.link.mainLine ? "落地通道" : "同图通道";
    const fontSize = 12;
    ctx.save();
    ctx.font = `600 ${fontSize}px ${fontFamily()}`;
    const width = Math.max(...lines.map((line) => ctx.measureText(line).width), ctx.measureText(tag).width) + 24;
    const height = 24 + lines.length * 18;
    let x = CONNECTOR.pointer.x + 18;
    let y = CONNECTOR.pointer.y + 18;
    if (x + width > state.width - 10) x = CONNECTOR.pointer.x - width - 18;
    if (y + height > state.height - 10) y = CONNECTOR.pointer.y - height - 18;
    ctx.fillStyle = "rgba(8, 14, 17, 0.94)";
    ctx.strokeStyle = rgba(row.link.color, 0.9);
    ctx.lineWidth = 1.5;
    roundedRect(ctx, x, y, width, height, 7);
    ctx.fill();
    ctx.stroke();
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = rgba(row.link.color, 0.95);
    ctx.fillText(tag, x + 12, y + 15);
    ctx.font = `500 ${fontSize}px ${fontFamily()}`;
    ctx.fillStyle = "#dbe8ea";
    lines.forEach((line, index) => ctx.fillText(line, x + 12, y + 33 + index * 18));
    ctx.restore();
  }

  // 图例从底图搬到界面层，只在这类成对通道的图上出现。
  // 图例已经画进底图右下角（extract_quetza_maze.py），界面层不再另浮一块。
  const CONNECTOR_LEGEND_IN_IMAGE = true;

  function drawConnectorLegend(ctx) {
    if (CONNECTOR_LEGEND_IN_IMAGE) return;
    if (!CONNECTOR.list.length) return;
    const rows = [
      { color: "#62cad6", dash: false, text: "见卡里戈斯前　①②③④ 按序走" },
      { color: "#d8544a", dash: false, text: "见卡里戈斯后　①②③ 按序走" },
      { color: "#93a5a8", dash: true, text: "悬停一扇门 → 亮出它的通道" },
    ];
    const fontSize = 10.5;
    ctx.save();
    ctx.font = `500 ${fontSize}px ${fontFamily()}`;
    const width = Math.max(...rows.map((row) => ctx.measureText(row.text).width)) + 68;
    const height = rows.length * 13 + 10;
    // 固定在视口右下角：不跟地图平移/缩放走，也不压住上排场景。
    const imageRight = state.offsetX + (state.content.x + state.content.width) * state.scale;
    const imageTop = state.offsetY + state.content.y * state.scale;
    const detail = document.getElementById("detailPanel");
    const canvasBox = dom.canvas.getBoundingClientRect();
    const pxScale = state.width / Math.max(1, canvasBox.width);
    let rightLimit = state.width - 14;
    // 右下角还坐着「详情」浮层和底部工具条，图例要让开它们。
    for (const id of ["detailPanel"]) {
      const el = document.getElementById(id);
      if (!el || el.hidden) continue;
      const box = el.getBoundingClientRect();
      if (!box.width) continue;
      const left = (box.left - canvasBox.left) * pxScale;
      if (left > width + 40) rightLimit = Math.min(rightLimit, left - 14);
    }
    const x = Math.max(14, rightLimit - width);
    const y = Math.max(8, state.height - height - 96);
    CONNECTOR.legend = { x, y, width, height };
    ctx.fillStyle = "rgba(8, 14, 17, 0.82)";
    ctx.strokeStyle = "rgba(120, 160, 170, 0.35)";
    ctx.lineWidth = 1;
    roundedRect(ctx, x, y, width, height, 7);
    ctx.fill();
    ctx.stroke();
    rows.forEach((row, index) => {
      const lineY = y + 13 + index * 14;
      ctx.save();
      if (row.dash) ctx.setLineDash([4, 4]);
      ctx.strokeStyle = row.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 12, lineY);
      ctx.lineTo(x + 50, lineY);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = "#cfdde0";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(row.text, x + 60, lineY);
    });
    ctx.restore();
  }

  function draw() {
    if (!state.open || !dom || !dom.canvas) return;
    const ctx = dom.canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
    ctx.clearRect(0, 0, state.width, state.height);
    clearQuestChainOverlay();
    window.KoronusText?.setRegions("locationCanvas", []);
    drawBackgroundLayer(ctx);

    const entry = state.current && state.current.entry;
    if (!entry) {
      updateSceneRouteView(null);
      drawMessage(ctx, t(state.errorKey || "noEntry"));
      return;
    }
    // 路线 DOM 层先同步一次：即使底图还在加载，也不会留下上一张图的路线。
    updateSceneRouteView(entry);

    if (state.imageReady && state.image && state.imageWidth > 0 && state.imageHeight > 0) {
      const width = state.imageWidth * state.scale;
      const height = state.imageHeight * state.scale;
      // A 24px shadow around a large image is expensive, and while the scale is
      // changing every frame it is the main source of zoom stutter. Skip it
      // during interaction and restore it once the gesture settles.
      const interactive = state.zoomActive || state.pointers.size > 0;
      ctx.save();
      if (!interactive) {
        ctx.shadowColor = "rgba(0, 0, 0, 0.7)";
        ctx.shadowBlur = 24;
      }
      ctx.drawImage(state.image, state.offsetX, state.offsetY, width, height);
      ctx.restore();

      const left = state.offsetX + state.content.x * state.scale;
      const top = state.offsetY + state.content.y * state.scale;
      const contentWidth = state.content.width * state.scale;
      const contentHeight = state.content.height * state.scale;
      ctx.strokeStyle = "rgba(143, 200, 210, 0.16)";
      ctx.lineWidth = 1;
      ctx.strokeRect(left + 0.5, top + 0.5, Math.max(0, contentWidth - 1), Math.max(0, contentHeight - 1));
    } else if (state.errorKey) {
      drawMessage(ctx, t(state.errorKey));
      return;
    }

    // Trigger markers are drawn after planets so a planet's own label never
    // covers them; each one is offset next to its host planet.
    const triggers = [];
    // 可调查点位：节点上有事件记录（原生 World Anomaly / 异常）或者手填了调查
    // 奖励的，在点位右上角挂一个蓝色问号，跟星系地图上的"?"同一套含义。
    const investigate = [];
    // 可降落点位：左上角挂一个小飞船角标；与右上角的调查问号互不遮挡，
    // 一个星球两者都有时两个角标会同时显示。
    const landable = [];
    // 星系空间里的储藏点（残骸/藏匿处/漂浮货物），右下角挂一个金色箱子角标。
    const sysCache = [];
    // Enemies are resolved before anything is drawn: a bubble needs the screen
    // position of every member, which is only known once the view is final.
    const enemies = [];
    // Resolve the pin layout for this exact view before anything is drawn, so
    // drawing and hit testing can never disagree about where a pin sits.
    pinLayoutFor(entry);
    // 场景脚印路线画在底图之上、门/点位之下，避免线压住可点击图标。
    drawSceneRoute(ctx, entry);
    // 连线层画在门与点位之前：线不能压住门图标，但必须压住底图。
    drawConnectors(ctx, entry);
    // 书本解谜链的单向箭头同理：先画线，再让书本标盖在线头上。
    drawQuestChainArrows(ctx, entry);
    drawStarRoutes(ctx, entry);
    // 有剧情书标的点位不再画原生图标（书标直接替代星球/点位标记）。
    const storyNodeIds = state.storyLayer && dlc4StoryVisible(entry)
      ? new Set(dlc4VisibleStoryGroups(entry).map((group) => group.node.id))
      : null;
    for (const node of mapNodesOf(entry)) {
      if (!nodeVisibleOnMap(node)) continue;
      if (!finiteNumber(node.px) || !finiteNumber(node.py)) continue;
      if (!dlc4NodePassesFilter(node)) continue;
      const point = pinPoint(node);
      const margin = 190;
      if (point.x < -margin || point.x > state.width + margin || point.y < -100 || point.y > state.height + margin) continue;
      if (storyNodeIds && storyNodeIds.has(node.id)) continue;
      if (node.type === "enemy") { enemies.push({ node, point }); continue; }
      const spaceBattle = spaceBattleFor(node);
      if (spaceBattle) { drawSpaceBattle(ctx, node, point, spaceBattle); continue; }
      if (isTriggerNode(node)) {
        triggers.push({ node, point });
        // 星图上的战利品触发器（残骸、漂浮货箱）也带金色箱子角标，并保留
        // 可调查问号：它们没有星球圆点，角标是唯一能看出"这里能捞东西"的线索。
        if (state.current.kind === "system" && Array.isArray(node.items) && node.items.length) {
          sysCache.push({ node, point });
          if (isInvestigateNode(node)) investigate.push({ node, point });
        }
        continue;
      }
      if (isInvestigateNode(node)) investigate.push({ node, point });
      if (state.current.kind === "system" && nodeChoices(node).length) landable.push({ node, point });
      if (state.current.kind === "system" && (node.type === "anomaly" || node.type === "event" || node.type === "planet")
          && Array.isArray(node.items) && node.items.length) sysCache.push({ node, point });
      if (node.type === "banter") { drawBanter(ctx, node, point); continue; }
      if (node.type === "npc") { drawNpc(ctx, node, point); continue; }
      if (node.type === "trap") { drawTrap(ctx, node, point); continue; }
      if (node.type === "mechanism") { drawMechanism(ctx, node, point); continue; }
      if (node.type === "skilldoor") { drawSkillDoor(ctx, node, point); continue; }
      if (node.type === "door") { drawDoor(ctx, node, point); continue; }
      if (node.type === "ship-exit") { drawShipExit(ctx, node, point); continue; }
      if (node.type === "entrance") { drawEntrance(ctx, node, point); continue; }
      if (node.type === "start") { drawStart(ctx, node, point); continue; }
      if (state.current.kind === "system") drawPlanet(ctx, node, point);
      else if (node.type === "point") drawPoint(ctx, node, point);
      else drawCache(ctx, node, point);
    }

    const enemyPoints = new Map(enemies.map((row) => [row.node, row.point]));
    const groups = enemyBubbleGroups(enemies.map((row) => row.node), (node) => enemyPoints.get(node));
    for (const group of groups) {
      if (!group.bubble) {
        const single = group.nodes[0];
        drawEnemy(ctx, single, enemyPoints.get(single));
        continue;
      }
      let sx = 0;
      let sy = 0;
      for (const node of group.nodes) {
        const point = enemyPoints.get(node);
        sx += point.x;
        sy += point.y;
      }
      const point = { x: sx / group.nodes.length, y: sy / group.nodes.length };
      group.point = point;
      group.proxy = null;
      drawEnemyCluster(ctx, group, point);
    }
    triggers.forEach(({ node, point }) => drawTrigger(ctx, node, point));
    investigate.forEach(({ node, point }) => drawInvestigate(ctx, node, point));
    landable.forEach(({ node, point }) => drawLandable(ctx, node, point));
    sysCache.forEach(({ node, point }) => drawSystemCache(ctx, node, point));
    // 选中圈最后画：挨得近的点位会互相压标签，画在节点之前会被后画的
    // 名字框盖住。书标有自己的紫色流动圈，海战有红色脉冲圈，都不叠加。
    if (state.selected) {
      const selectedNode = mapNodesOf(entry).find((node) =>
        String(node.id || "") === String(state.selected.id || "")
        && nodeVisibleOnMap(node) && dlc4NodePassesFilter(node));
      if (selectedNode && !usesBookSelectionRing(selectedNode)
          && !spaceBattleFor(selectedNode)
          && !(storyNodeIds && storyNodeIds.has(selectedNode.id))) {
        let ringPoint = pinPoint(selectedNode);
        let ringRadius = selectionRingRadius(selectedNode);
        if (selectedNode.type === "enemy") {
          const group = groups.find((row) =>
            row.nodes.some((node) => String(node.id || "") === String(selectedNode.id || "")));
          if (group && group.bubble && group.point) {
            ringPoint = group.point;
            ringRadius = 20;
          }
        }
        drawNodeSelectionRing(ctx, ringPoint, ringRadius, selectionRingColor(selectedNode));
      }
    }
    // 亡者行军星图：剧情书标压在最上层，避免被星球标签和角标盖住。
    drawDlc4StoryLayer(ctx, entry);
    // 成就奖杯：金色奖杯钉在点位（节点或坐标）上，整图级成就收底部托盘。
    // 左侧「成就」筛选取消时整层隐藏（本图托盘 + 点位奖杯一起藏）。
    if (state.kinds.achievement !== false) {
      window.KoronusAchievementTrophies?.draw(ctx, {
        ...trophyOptions(entry),
        language: state.language,
        hover: state.hoveredTrophy,
        selectedNum: state.selectedTrophyNum,
        drag: state.trophyDrag && state.trophyDrag.moved
          ? { pin: state.trophyDrag.pin, x: state.trophyDrag.x, y: state.trophyDrag.y }
          : null,
      });
    }
    // A few native investigation POIs are attached to the system itself rather
    // than to an extracted planet. Keep the same ? affordance near the star.
    if (state.current.kind === "system" && window.KORONUS_INVESTIGATION_UNMAPPED_SYSTEMS?.[state.current.id]) {
      drawInvestigate(ctx, null, { x: state.width / 2 + 4, y: state.height / 2 - 4 });
    }

    if (!state.imageReady && !state.errorKey) drawMessage(ctx, t("loading"));
    window.KoronusAnnotations?.draw(ctx, markerPoint, "locationCanvas", currentMapKey(),
      (marker) => state.kinds[marker.kind || "hint"] !== false);
    drawConnectorLegend(ctx);
    drawConnectorTip(ctx);
    drawArrowDraft(ctx);
    // 画布完成后再同步一次，确保平移/缩放后的路线与点位严格重合。
    updateSceneRouteView(entry);
    // 下水道（第四章）任务链黄线：独立顶层画布，最后绘制，压在所有图层和界面元素上方。
    drawQuestChainOverlay(entry);
  }

  function addSection(body, titleKey, children) {
    body.append(makeElement("h3", "detail-section-title", t(titleKey)));
    if (!children.length) {
      body.append(makeElement("p", "location-empty", t(titleKey === "eventsTitle" ? "noEvents" : titleKey === "resourcesTitle" ? "noResources" : "noItems")));
      return;
    }
    children.forEach((child) => body.append(child));
  }

  // 亡者行军点位详情里的「剧情步骤」：按任务名归组，只显示任务名。
  // 执行序号和攻略编号不再进入界面，避免把到访顺序误读成攻略步骤。
  function renderDlc4Story(body, node) {
    const entry = state.current && state.current.entry;
    if (!node || !dlc4StoryVisible(entry)) return;
    const rows = dlc4StoryRows(entry).filter((row) => row.node === node);
    if (!rows.length) return;
    const groups = new Map();
    rows.forEach((row) => {
      const title = dlc4StoryLabel(row.stop) || t("unknownName");
      const key = `${row.ally ? "ally" : "main"}|${title}`;
      let group = groups.get(key);
      if (!group) {
        group = { title, ally: row.ally, rows: [] };
        groups.set(key, group);
      }
      group.rows.push(row);
    });
    const children = [...groups.values()].map((group) => {
      const item = makeElement("div", "location-story-step");
      const head = makeElement("div", "location-story-step-head");
      head.append(makeElement("strong", "location-story-step-title", group.title));
      const allyLabel = group.rows[0].stop.kind === "ee" ? "队友调查事件" : "队友任务";
      if (group.ally) {
        head.append(makeElement("span", "location-story-step-no is-ally", allyLabel));
      }
      item.append(head);
      return item;
    });
    addSection(body, "storyStepSection", children);
  }

  function renderEvents(body, node) {
    const events = Array.isArray(node.events) ? node.events.filter((event) => event && typeof event === "object") : [];
    const children = events.map((event) => {
      const wrapper = makeElement("div", "location-event-record");
      const row = makeElement("div", "location-event");
      const eventType = localized(event.type);
      const rawName = localized(event.name);
      const internalName = typeof event.internalName === "string" ? event.internalName.trim() : "";
      const eventName = rawName && rawName !== internalName ? rawName : eventType || t("unknownName");
      row.append(makeElement("span", "location-event-mark", "?"));
      row.append(makeElement("span", "location-event-name", eventName));
      if (eventType && eventName !== eventType) row.append(makeElement("span", "location-tag", eventType));
      wrapper.append(row);
      const dialogue = Array.isArray(event.dialogue) ? event.dialogue.map(gameText).filter(Boolean) : [];
      if (dialogue.length) {
        const quotes = makeElement("div", "location-event-dialogue");
        dialogue.forEach((text) => quotes.append(makeElement("p", "", text)));
        wrapper.append(quotes);
      }
      if (event.combat && Array.isArray(event.combat.enemies) && event.combat.enemies.length) {
        const section = makeElement("div", "location-combat");
        section.append(makeElement("h3", "detail-section-title", t("enemiesTitle")));
        event.combat.enemies.forEach((enemy) => {
          const enemyRow = makeElement("div", "location-combat-enemy");
          const heading = makeElement("div", "location-combat-name");
          heading.append(makeElement("span", "", localized(enemy.name) || t("unknownName")));
          if (enemy.count !== undefined) heading.append(makeElement("span", "location-item-qty", `× ${enemy.count}`));
          enemyRow.append(heading);
          const stats = Array.isArray(enemy.stats) ? enemy.stats.filter((stat) => stat && displayValue(stat.value)) : [];
          if (stats.length) {
            const list = makeElement("dl", "equipment-stats");
            stats.forEach((stat) => {
              const cell = makeElement("div", "equipment-stat");
              cell.append(makeElement("dt", "", localized(stat.name) || displayValue(stat.key)));
              cell.append(makeElement("dd", "", displayValue(stat.value)));
              list.append(cell);
            });
            enemyRow.append(list);
          }
          section.append(enemyRow);
        });
        wrapper.append(section);
      }
      return wrapper;
    });
    addSection(body, "eventsTitle", children);
  }

  // ---------------------------------------------------------------------
  // 调查点（可调查地点）
  // ---------------------------------------------------------------------
  // 原生数据里，星图上的"可调查点"（PointsForResearchProgress）是独立图标：
  // 点开只走一段剧情、可能给奖励，不降落。tools/build_investigation_points.py
  // 已从蓝图缓存里抽出这些剧情与分支奖励，按 systemId 存成数组，显示在星系详情
  // 的"调查点奖励"里；这里仍支持按点位手填/修正：
  //   window.KORONUS_INVESTIGATION_POINTS["<nodeId 或 systemId|nodeId>"] = {
  //     rewards: ["获得 …", "特性：…"],        // 固定奖励
  //     choices: [["A", "B"]]                  // 只能选一种的奖励组
  //   };
  // 手填内容同时会汇总进星系详情里的"星系资源统计"。
  const NODE_NOTE_KEY = "koronus:node-notes";
  const NODE_NOTE_EN_KEY = "koronus:node-notes-en-v1";

  function nodeNotes() {
    try { return JSON.parse(localStorage.getItem(NODE_NOTE_KEY) || "{}") || {}; }
    catch { return {}; }
  }

  function nodeEnglishMode() {
    return document.documentElement.lang.toLowerCase().startsWith("en");
  }

  function readEnglishNodeNotes() {
    try {
      const raw = JSON.parse(localStorage.getItem(NODE_NOTE_EN_KEY) || "{}");
      return raw && typeof raw === "object" ? raw : {};
    } catch {
      return {};
    }
  }

  function nodeNoteDisplay(nodeId) {
    const zh = nodeNotes()[nodeId] || "";
    if (!nodeEnglishMode() || !String(zh).trim()) return zh;
    const localEn = readEnglishNodeNotes();
    if (typeof localEn[nodeId] === "string" && localEn[nodeId].trim()) return localEn[nodeId];
    const overlay = window.KORONUS_CUSTOM_TEXTS_EN?.nodeNotes?.[nodeId];
    if (!overlay || typeof overlay.en !== "string" || !overlay.en.trim()) return zh;
    if (overlay.zh && zh !== overlay.zh) return zh;
    return overlay.en;
  }

  function saveNodeNote(nodeId, html) {
    if (nodeEnglishMode()) {
      const en = readEnglishNodeNotes();
      if (html && html.trim() && html !== "<br>") en[nodeId] = html;
      else delete en[nodeId];
      try { localStorage.setItem(NODE_NOTE_EN_KEY, JSON.stringify(en)); }
      catch { /* 存储满/被禁用时只保留本次编辑 */ }
      return;
    }
    const notes = nodeNotes();
    if (html && html.trim() && html !== "<br>") notes[nodeId] = html;
    else delete notes[nodeId];
    try { localStorage.setItem(NODE_NOTE_KEY, JSON.stringify(notes)); }
    catch { /* 存储满/被禁用时只保留本次编辑 */ }
  }

  function investigationRecord(node) {
    if (!node) return null;
    const override = normalizeRewardRecord(pointRewardOverrides()[node.id]);
    return override || fileRewardRecord(node);
  }

  const POINT_REWARD_KEY = "koronus:point-rewards";
  // draw() 每帧都会问每个节点"是不是调查点"，localStorage 不能在这里反复解析。
  let rewardOverrideCache = null;

  function pointRewardOverrides() {
    if (rewardOverrideCache) return rewardOverrideCache;
    try { rewardOverrideCache = JSON.parse(localStorage.getItem(POINT_REWARD_KEY) || "{}") || {}; }
    catch { rewardOverrideCache = {}; }
    return rewardOverrideCache;
  }

  function savePointRewards(nodeId, record) {
    const all = { ...pointRewardOverrides() };
    const hasContent = record && (record.poi || (record.rewards || []).length || (record.choices || []).length);
    if (hasContent) all[nodeId] = record;
    else delete all[nodeId];
    rewardOverrideCache = all;
    investigateMemo.clear();
    try { localStorage.setItem(POINT_REWARD_KEY, JSON.stringify(all)); }
    catch { /* 存储满/被禁用时只保留本次编辑 */ }
  }

  function localizedRewardText(value) {
    if (value && typeof value === "object") {
      return String(value[state.language] || value.zh || value.en || "").trim();
    }
    return String(value || "").trim();
  }

  function normalizeRewardRecord(raw) {
    if (!raw) return null;
    const rewards = (Array.isArray(raw.rewards) ? raw.rewards : [])
      .map(localizedRewardText).filter(Boolean);
    const choices = (Array.isArray(raw.choices) ? raw.choices : [])
      .filter((group) => Array.isArray(group))
      .map((group) => group.map(localizedRewardText).filter(Boolean))
      .filter((group) => group.length);
    const story = (Array.isArray(raw.story) ? raw.story : [])
      .map(localizedRewardText).filter(Boolean);
    const note = raw.note ? localizedRewardText(raw.note) : "";

    function normalizeFlowBlocks(blocks) {
      if (!Array.isArray(blocks)) return [];
      return blocks.map((block) => {
        if (!block || typeof block !== "object") return null;
        const type = String(block.type || "").trim();
        if (type === "text") {
          const text = localizedRewardText(block.zh || block.en || "");
          return text ? { type: "text", zh: text } : null;
        }
        if (type === "loop") {
          const text = localizedRewardText(block.zh || block.en || "");
          return text ? { type: "loop", zh: text } : null;
        }
        if (type === "group") {
          const groupChoices = (Array.isArray(block.choices) ? block.choices : [])
            .map(normalizeFlowChoice).filter(Boolean);
          if (!groupChoices.length) return null;
          return {
            type: "group",
            choices: groupChoices,
            sharedResult: normalizeFlowBlocks(block.sharedResult),
            shared: block.shared === true,
          };
        }
        if (type === "check") {
          const success = normalizeFlowBlocks(block.success);
          const fail = normalizeFlowBlocks(block.fail);
          if (!success.length && !fail.length
              && !localizedRewardText(block.successReward || "")
              && !localizedRewardText(block.failReward || "")) return null;
          return {
            type: "check",
            zh: localizedRewardText(block.zh || block.en || "") || t("flowCheckTitle"),
            success,
            fail,
            successReward: localizedRewardText(block.successReward || ""),
            failReward: localizedRewardText(block.failReward || ""),
            successEffect: localizedRewardText(block.successEffect || ""),
            failEffect: localizedRewardText(block.failEffect || ""),
          };
        }
        const zh = localizedRewardText(block.zh || block.en || "");
        const reward = localizedRewardText(block.reward || "");
        const effect = localizedRewardText(block.effect || "");
        if (!zh && !reward) return null;
        return { type: "choice", zh, reward, effect };
      }).filter(Boolean);
    }

    function normalizeFlowChoice(block) {
      if (!block || typeof block !== "object") return null;
      const zh = localizedRewardText(block.zh || block.en || "");
      const reward = localizedRewardText(block.reward || "");
      const effect = localizedRewardText(block.effect || "");
      if (!zh && !reward) return null;
      return {
        zh,
        reward,
        effect,
        result: normalizeFlowBlocks(block.result),
      };
    }

    const flow = normalizeFlowBlocks(raw.flow);
    return { poi: raw.poi === true, rewards, choices, story, note, flow };
  }

  function fileRewardRecord(node) {
    // Native investigation POIs are attached to the planet/cache node by the
    // blueprint component that hosts them.  This table is generated from the
    // star-system map, so story-only points also get their ? marker.
    const nodeStore = window.KORONUS_INVESTIGATION_NODES;
    if (nodeStore && nodeStore[node.id]) return normalizeRewardRecord(nodeStore[node.id]);
    const store = window.KORONUS_INVESTIGATION_POINTS;
    if (!store) return null;
    const raw = store[node.id] || (node.systemId ? store[`${node.systemId}|${node.id}`] : null);
    // 按系统存的数组是原生调查点列表，由星系详情面板统一展示，这里不当作单点记录。
    if (!raw || Array.isArray(raw)) return null;
    return normalizeRewardRecord(raw);
  }

  // 编辑框文本格式：第一段是固定奖励（每行一条），"===" 之后每段是一组只能选一种的奖励。
  function rewardsToText(record) {
    if (!record) return "";
    const blocks = [(record.rewards || []).join("\n")];
    (record.choices || []).forEach((group) => blocks.push(group.join("\n")));
    return blocks.join("\n===\n");
  }

  function textToRewards(text) {
    const blocks = String(text || "").split(/^=+$/m)
      .map((block) => block.split("\n").map((line) => line.trim()).filter(Boolean));
    return { rewards: blocks[0] || [], choices: blocks.slice(1).filter((group) => group.length) };
  }

  // 战利品触发器不算调查点（它们只是掉落），其余事件（异常状况 / World Anomaly
  // 等）按调查点处理；数据文件里也可以用 poi: true 手动点标。
  const LOOT_EVENT_LABEL = /^(loot|战利品)$/i;

  function isInvestigateEvent(event) {
    if (!event || typeof event !== "object") return false;
    const type = event.type || {};
    return !LOOT_EVENT_LABEL.test(String(type.zh || type.en || "").trim());
  }

  // draw() 每帧都会问一遍"这个点位是不是调查点"，结果缓存起来。
  const investigateMemo = new Map();

  function isInvestigateNode(node) {
    if (!node) return false;
    if ((node.events || []).some(isInvestigateEvent)) return true;
    if (investigateMemo.has(node.id)) return investigateMemo.get(node.id);
    const record = investigationRecord(node);
    const isPoi = Boolean(record && (record.poi || record.rewards.length || record.choices.length || record.story.length));
    investigateMemo.set(node.id, isPoi);
    return isPoi;
  }

  function growNoteBox(el) {
    el.style.height = "auto";
    el.style.height = `${Math.max(el.scrollHeight, 96)}px`;
  }

  // ---- 调查点奖励：装备 / 特性 / 货物都做成可悬浮、可点开的实体 -------------
  // 调查奖励在数据里是一句人话（“获得货舱：黑暗结晶碎片 ×8”）。这里把名字拆出来
  // 去 item-details.js / traits.js 里反查：命中就渲染成可点开的奖励块，查不到的
  // （殖民地资源、剧情物品）保持原来的纯文本标签，文案一个字不动。
  const REWARD_PREFIX = /^(?:获得货舱|获得战利品|获得|消耗|失去)\s*[:：]\s*/;
  const TRAIT_PREFIX = /^特性\s*[:：]\s*/;
  const REWARD_QTY = /\s*[×xX*]\s*\d+\s*$/;

  let itemNameIndexCache = null;
  function itemNameIndex() {
    if (itemNameIndexCache) return itemNameIndexCache;
    const index = new Map();
    const items = (window.KORONUS_ITEM_DETAILS || {}).items || {};
    Object.keys(items).forEach((uuid) => {
      const record = items[uuid] || {};
      const zh = localized(record.name);
      if (!zh || index.has(zh)) return;
      index.set(zh, uuid);
    });
    itemNameIndexCache = index;
    return index;
  }

  function traitByName(name) {
    const wanted = String(name || "").trim();
    if (!wanted) return null;
    const store = (window.KORONUS_TRAITS || {}).traits || {};
    for (const key of Object.keys(store)) {
      const trait = store[key];
      if (!trait) continue;
      if (localized(trait.name) === wanted || trait.id === wanted) return trait;
    }
    return null;
  }

  // 特性没有装备槽，借用装备卡的外观：槽位写“特性”，描述 + 效果 + 获取途径。
  function traitAsItem(trait) {
    return {
      uuid: `trait:${trait.id}`,
      kind: "trait",
      name: trait.name,
      equipmentType: { zh: "特性", en: "Trait" },
      description: trait.description,
      traitEffects: Array.isArray(trait.effects) ? trait.effects : [],
      traitSource: trait.source || null,
    };
  }

  function rewardChipFor(part) {
    const text = String(part || "").trim();
    if (!text) return null;
    const traitMatch = text.match(TRAIT_PREFIX);
    if (traitMatch) {
      const name = text.slice(traitMatch[0].length).replace(REWARD_QTY, "").trim();
      const trait = traitByName(name);
      if (!trait) return null;
      return { kind: "trait", trait, name, qty: "", prefix: "" };
    }
    const prefixMatch = text.match(REWARD_PREFIX);
    const prefix = prefixMatch ? prefixMatch[0].replace(/\s*[:：]\s*$/, "").trim() : "";
    const body = text.replace(REWARD_PREFIX, "");
    const qtyMatch = body.match(REWARD_QTY);
    const qty = qtyMatch ? qtyMatch[0].replace(/\s/g, "") : "";
    const name = body.replace(REWARD_QTY, "").trim();
    if (!name) return null;
    const uuid = itemNameIndex().get(name);
    if (!uuid) return null;
    const record = ((window.KORONUS_ITEM_DETAILS || {}).items || {})[uuid] || {};
    return {
      kind: "item",
      item: { ...record, uuid, name: record.name || { zh: name, en: name } },
      name,
      qty,
      prefix,
    };
  }

  function rewardPartNode(part, fallbackClass) {
    const chip = rewardChipFor(part);
    if (!chip) {
      return makeElement("span", fallbackClass || "location-tag location-tag-reward", String(part || "").trim());
    }
    const wrap = makeElement("span", "location-reward-entity");
    if (chip.prefix) wrap.append(makeElement("span", "location-reward-prefix", chip.prefix));
    const button = makeElement("button", `location-tag location-tag-reward location-reward-chip ${chip.kind === "trait" ? "is-trait" : "is-item"}`);
    button.type = "button";
    button.append(makeElement("span", "location-reward-name", chip.name));
    if (chip.qty) button.append(makeElement("span", "location-reward-qty", chip.qty));
    const subject = chip.kind === "trait" ? traitAsItem(chip.trait) : chip.item;
    button.title = t("rewardOpenHint");
    const show = () => showItemTooltip(subject, button);
    button.addEventListener("mouseenter", show);
    button.addEventListener("focus", show);
    button.addEventListener("mouseleave", hideItemTooltip);
    button.addEventListener("blur", hideItemTooltip);
    button.addEventListener("click", () => {
      hideItemTooltip();
      openEquipment(subject, null);
    });
    wrap.append(button);
    return wrap;
  }

  // 药剂谜题备注：{jump} 跳到合成地点，{item}/{item2}… 是带悬浮框、可点开的内联物品。
  // 同一台连接器可能有两套配方（粘性溶液 / 微光灵液），所以既支持单件 potionPuzzleItem，
  // 也支持 potionPuzzleItems 数组；{item} 取第一件，{item2} 取第二件，依此类推。
  function potionPuzzleNoteNode(node) {
    const noteText = node.potionPuzzleNote
      && (node.potionPuzzleNote[state.language] || node.potionPuzzleNote.zh);
    if (!noteText) return null;
    const wrap = makeElement("span", "location-potion-note");
    const jump = node.potionPuzzleJump || {};
    const items = Array.isArray(node.potionPuzzleItems) && node.potionPuzzleItems.length
      ? node.potionPuzzleItems
      : (node.potionPuzzleItem ? [node.potionPuzzleItem] : []);
    const appendItem = (item) => {
      if (!item) return;
      const uuid = String(item.uuid || "").toLowerCase();
      const record = ((window.KORONUS_ITEM_DETAILS || {}).items || {})[uuid] || {};
      const name = localized(record.name) || localized(item.name) || "";
      if (!name) return;
      const subject = { ...record, uuid, name: record.name || item.name };
      const button = makeElement("button", "location-tag location-tag-reward location-reward-chip is-item location-potion-item");
      button.type = "button";
      button.append(makeElement("span", "location-reward-name", name));
      button.title = t("rewardOpenHint");
      const show = () => showItemTooltip(subject, button);
      button.addEventListener("mouseenter", show);
      button.addEventListener("focus", show);
      button.addEventListener("mouseleave", hideItemTooltip);
      button.addEventListener("blur", hideItemTooltip);
      button.addEventListener("click", (event) => {
        event.stopPropagation();
        hideItemTooltip();
        openEquipment(subject, null);
      });
      wrap.append(button);
    };
    String(noteText).split(/(\{jump\}|\{item\d*\})/g).forEach((piece) => {
      if (!piece) return;
      if (piece === "{jump}") {
        const entry = state.current && state.current.entry;
        const target = mapNodesOf(entry).find((row) => String(row.id) === String(jump.nodeId));
        const label = localized(jump.label) || (target ? entityName(target, "cache") : "");
        if (!label) return;
        if (!target) {
          wrap.append(makeElement("span", "location-potion-jump is-static", label));
          return;
        }
        const button = makeElement("button", "location-potion-jump", label);
        button.type = "button";
        button.addEventListener("click", (event) => {
          event.stopPropagation();
          focusStoryNode(target);
        });
        wrap.append(button);
        return;
      }
      const itemMatch = /^\{item(\d*)\}$/.exec(piece);
      if (itemMatch) {
        const index = itemMatch[1] ? Number(itemMatch[1]) - 1 : 0;
        appendItem(items[index]);
        return;
      }
      wrap.append(document.createTextNode(piece));
    });
    return wrap;
  }

  function renderInvestigationStory(body, node) {
    const record = investigationRecord(node);
    const story = (record?.story || []).filter(Boolean);
    const flow = Array.isArray(record?.flow) ? record.flow : null;
    if (!story.length && !flow?.length) return;
    const wrap = makeElement("div", "location-event-dialogue location-investigation-story");
    if (record.note) wrap.append(makeElement("div", "location-choice-note location-stage-note", String(record.note)));

    if (flow?.length) {
      const randomMark = "【随机】";
      const appendTag = (row, text) => {
        const part = String(text || "").trim();
        if (!part) return;
        if (part.startsWith(randomMark)) {
          row.append(makeElement("span", "location-tag location-tag-random", t("randomTag")));
          row.append(rewardPartNode(part.slice(randomMark.length).trim()));
        } else if (/^(消耗|失去)/.test(part)) {
          row.append(rewardPartNode(part, "location-tag location-tag-cost"));
        } else {
          row.append(rewardPartNode(part));
        }
      };
      const appendRewardLine = (container, reward) => {
        const parts = String(reward || "").split("、").map((part) => part.trim()).filter(Boolean);
        if (!parts.length) return;
        const row = makeElement("div", "location-choice-rewards");
        parts.forEach((part, index) => {
          if (index) row.append(makeElement("span", "location-reward-sep", "、"));
          appendTag(row, part);
        });
        container.append(row);
      };
      const appendChoice = (choice, container, depth = 0) => {
        const card = makeElement("div", "location-flow-choice location-flow-branch");
        card.dataset.depth = String(Math.min(depth, 3));
        const head = makeElement("div", "location-flow-choice-head");
        head.append(makeElement("span", "location-tag location-tag-choice",
          choice.zh || t("untitledChoice")));
        const effect = String(choice.effect || "").trim();
        const reward = String(choice.reward || "").trim();
        if (effect) head.append(makeElement("span", "location-choice-effect", t("choiceEffect") + effect));
        if (!reward) head.append(makeElement("span", "location-tag location-tag-none", t("noRewardTag")));
        card.append(head);
        if (reward) appendRewardLine(card, reward);
        const result = Array.isArray(choice.result) ? choice.result : [];
        if (result.length) {
          const resultEl = makeElement("div", "location-flow-result");
          resultEl.append(makeElement("div", "location-flow-result-label", t("choiceResult")));
          appendBlocks(result, resultEl, depth + 1);
          card.append(resultEl);
        }
        container.append(card);
      };
      const appendCheckSide = (container, label, blocks, reward, effect, className) => {
        const side = makeElement("div", `location-flow-check-side ${className}`);
        side.append(makeElement("div", "location-flow-check-label", label));
        if (effect) side.append(makeElement("div", "location-choice-effect", t("choiceEffect") + effect));
        if (!reward) {
          side.append(makeElement("span", "location-tag location-tag-none", t("noRewardTag")));
        } else {
          appendRewardLine(side, reward);
        }
        if (blocks?.length) appendBlocks(blocks, side, 1);
        container.append(side);
      };
      const appendBlocks = (blocks, container, depth = 0) => {
        (blocks || []).forEach((block) => {
          if (!block) return;
          if (block.type === "text") {
            container.append(makeElement("p", "location-flow-text", String(block.zh || "")));
            return;
          }
          if (block.type === "loop") {
            container.append(makeElement("div", "location-flow-loop",
              "↩ " + (block.zh || t("loopTag"))));
            return;
          }
          if (block.type === "group") {
            const group = makeElement("div", "location-flow-group");
            group.dataset.depth = String(Math.min(depth, 3));
            group.append(makeElement("div", "location-flow-group-label", t("choiceGroup")));
            (block.choices || []).forEach((choice) => appendChoice(choice, group, depth));
            const shared = Array.isArray(block.sharedResult) ? block.sharedResult : [];
            if (shared.length) {
              const sharedEl = makeElement("div", "location-flow-result location-flow-shared");
              sharedEl.append(makeElement("div", "location-flow-result-label", t("choiceSharedResult")));
              appendBlocks(shared, sharedEl, depth + 1);
              group.append(sharedEl);
            }
            container.append(group);
            return;
          }
          if (block.type === "check") {
            const check = makeElement("div", "location-flow-check");
            check.append(makeElement("div", "location-flow-check-title",
              block.zh || t("flowCheckTitle")));
            appendCheckSide(check, t("checkSuccess"), block.success,
              block.successReward, block.successEffect, "is-success");
            appendCheckSide(check, t("checkFail"), block.fail,
              block.failReward, block.failEffect, "is-fail");
            container.append(check);
            return;
          }
          // 兼容旧的扁平 choice 块。
          appendChoice(block, container, depth);
        });
      };
      appendBlocks(flow, wrap, 0);
    } else {
      story.forEach((text) => wrap.append(makeElement("p", "", String(text))));
    }
    addSection(body, "investigationStory", [wrap]);
  }

  function renderInvestigationRewards(body, node) {
    const record = investigationRecord(node);
    const rewards = record ? record.rewards : [];
    // normalizeRewardRecord 永远给空数组，这里必须判长度，否则 choices 会被吞掉。
    const choices = record && !(record.flow && record.flow.length) ? record.choices : [];
    const children = [];
    const randomMark = "【随机】";
    const appendReward = (row, text) => {
      const part = String(text || "").trim();
      if (!part) return;
      if (part.startsWith(randomMark)) {
        row.append(makeElement("span", "location-tag location-tag-random", t("randomTag")));
        row.append(rewardPartNode(part.slice(randomMark.length).trim()));
      } else if (/^(消耗|失去)/.test(part)) {
        row.append(rewardPartNode(part, "location-tag location-tag-cost"));
      } else {
        row.append(rewardPartNode(part));
      }
    };
    rewards.forEach((text) => {
      const row = makeElement("div", "location-event-record location-reward-row");
      appendReward(row, text);
      children.push(row);
    });
    choices.forEach((group) => {
      const wrap = makeElement("div", "location-event-record location-choice-group");
      wrap.append(makeElement("div", "location-choice-hint", t("investigationChoices")));
      const list = makeElement("div", "location-choice-list");
      let hasRandom = false;
      group.forEach((text) => {
        const line = String(text || "");
        const parts = line.split(/\s*→\s*/);
        const choice = (parts[0] || "").trim();
        const reward = parts.slice(1).join(" → ").trim();
        const row = makeElement("div", "location-choice-row");
        row.append(makeElement("span", "location-tag location-tag-choice", choice || t("untitledChoice")));
        if (reward) {
          row.append(makeElement("span", "location-choice-arrow", "→"));
          const parts = reward.split("、").map((part) => part.trim()).filter(Boolean);
          parts.forEach((part, index) => {
            if (index) row.append(makeElement("span", "location-reward-sep", "、"));
            if (part.startsWith(randomMark)) hasRandom = true;
            appendReward(row, part);
          });
        } else {
          row.append(makeElement("span", "location-tag location-tag-none", t("noRewardTag")));
        }
        list.append(row);
      });
      wrap.append(list);
      if (hasRandom) wrap.append(makeElement("div", "location-choice-note", t("randomRewardNote")));
      children.push(wrap);
    });

    // 手填/修正奖励：原生导出里没有这些分支奖励，只能人工补，边玩边填。
    if (!rewards.length && !choices.length) return;
    const editRow = makeElement("div", "location-detail-actions");
    const editButton = makeElement("button", "location-action location-reward-edit", t("editRewards"));
    editButton.type = "button";
    editRow.append(editButton);
    children.push(editRow);
    const editor = makeElement("textarea", "location-note-box location-reward-editor");
    editor.value = rewardsToText(record);
    editor.placeholder = t("rewardEditorHint");
    editor.spellcheck = false;
    editor.hidden = true;
    const saveRow = makeElement("div", "location-detail-actions");
    saveRow.hidden = true;
    const saveButton = makeElement("button", "location-action location-reward-save", t("saveRewards"));
    saveButton.type = "button";
    saveRow.append(saveButton);
    children.push(editor, saveRow);
    editButton.addEventListener("click", () => {
      const show = editor.hidden;
      editor.hidden = !show;
      saveRow.hidden = !show;
      if (show) { growNoteBox(editor); editor.focus(); }
    });
    editor.addEventListener("input", () => growNoteBox(editor));
    saveButton.addEventListener("click", () => {
      const next = textToRewards(editor.value);
      next.poi = Boolean(record && record.poi);
      next.story = record && Array.isArray(record.story) ? record.story : [];
      // 手填框只编辑 rewards；flow（逐段剧情与分支奖励）必须原样带回，否则一保存就整个丢掉。
      if (record && Array.isArray(record.flow)) next.flow = record.flow;
      savePointRewards(node.id, next);
      const keep = dom.detailBody ? dom.detailBody.scrollTop : 0;
      renderDetail();
      if (dom.detailBody) dom.detailBody.scrollTop = keep;
    });
    addSection(body, "investigationRewards", children);
  }

  // 事件下面的手填框：和星系弹框里的备注一样，可编辑、可粘贴截图，自动存本机。
  function renderNodeNote(body, node) {
    body.append(makeElement("h3", "detail-section-title", t("noteTitle")));
    const box = makeElement("div", "location-note-box");
    box.contentEditable = "true";
    box.spellcheck = false;
    box.dataset.placeholder = t("notePlaceholder");
    box.setAttribute("role", "textbox");
    box.setAttribute("aria-multiline", "true");
    box.innerHTML = nodeNoteDisplay(node.id) || "";
    body.append(box);
    growNoteBox(box);
    box.addEventListener("input", () => {
      saveNodeNote(node.id, box.innerHTML);
      growNoteBox(box);
    });
    box.addEventListener("paste", (event) => {
      const items = Array.from(event.clipboardData?.items || []);
      const images = items.filter((item) => item.type.startsWith("image/"));
      if (!images.length) return; // 纯文字走浏览器默认粘贴
      event.preventDefault();
      for (const item of images) {
        const file = item.getAsFile();
        if (!file) continue;
        const reader = new FileReader();
        reader.onload = () => {
          const image = document.createElement("img");
          image.src = String(reader.result || "");
          image.alt = "粘贴的截图";
          box.append(image);
          saveNodeNote(node.id, box.innerHTML);
          growNoteBox(box);
        };
        reader.readAsDataURL(file);
      }
    });
  }

  function renderResources(body, node) {
    const resources = Array.isArray(node.resources) ? node.resources.filter((resource) => resource && typeof resource === "object") : [];
    const children = resources.map((resource) => {
      const row = makeElement("div", "location-resource");
      const name = localized(resource.name) || t("unknownName");
      const link = makeElement("a", "resource-link location-resource-name", name);
      link.href = "#";
      link.dataset.resource = name;
      link.title = name;
      link.addEventListener("click", (event) => {
        event.preventDefault();
        window.KoronusMap?.focusResource?.(name);
      });
      row.append(link);
      const count = displayValue(resource.count);
      if (count) row.append(makeElement("span", "location-resource-count", `× ${count}`));
      return row;
    });
    addSection(body, "resourcesTitle", children);
  }

  // 星站 / 异常点上挂的剧情分支树：详情框给一个直达按钮（不挂在任何地图上的树）
  function renderStoryTreeAction(body, node) {
    const api = window.KoronusStoryTree;
    if (!api || typeof api.treesForNode !== "function") return;
    const trees = api.treesForNode(node.id);
    if (!trees.length) return;
    const wrap = makeElement("div", "location-detail-actions");
    trees.forEach((tree) => {
      const meta = tree.meta || {};
      const title = localized(meta.title) || meta.id;
      const button = makeElement("button", "location-action story-tree-entry",
        trees.length > 1 ? title : (document.documentElement.lang === "en" ? "Story branch tree" : "剧情分支树"));
      button.type = "button";
      button.title = title;
      button.addEventListener("click", () => {
        const list = api.treesForNode(node.id);
        api.open(tree, list, list.indexOf(tree), { allowAdd: false });
      });
      wrap.append(button);
    });
    body.append(wrap);
  }

  function cacheNoteKey(node) {
    const mapId = state.current && state.current.id ? state.current.id : "map";
    return `cache:${mapId}:${node && (node.id || `${node.px || 0}:${node.py || 0}`)}`;
  }

  function npcNoteKey(node) {
    const mapId = state.current && state.current.id ? state.current.id : "map";
    return `npc:${mapId}:${node && (node.id || `${node.px || 0}:${node.py || 0}`)}`;
  }

  function renderNpcGifts(body, node) {
    const gifts = npcGiftList(node);
    if (!gifts.length) return;
    const rows = [];
    for (const gift of gifts) {
      const before = rows.length;
      if (gift.note) {
        rows.push(makeElement("p", "location-npc-gift-note", localized(gift.note)));
      }
      const story = gift.story;
      if (story && (story.before || story.after)) {
        const box = makeElement("div", "location-npc-gift-story");
        for (const [label, text] of [["赠予前：", story.before], ["赠予后：", story.after]]) {
          if (!text) continue;
          const line = makeElement("p", "location-npc-gift-story-line");
          line.append(makeElement("span", "location-npc-gift-story-label", label));
          line.append(document.createTextNode(localized(text)));
          box.append(line);
        }
        rows.push(box);
      }
      for (const item of gift.items || []) {
        rows.push(itemChipButton(item, node, { gift: true }));
      }
      for (const group of gift.groups || []) {
        if (group && (group.items || []).length) rows.push(itemGroupRow(group, node, { gift: true }));
      }
      for (const rep of Array.isArray(gift.reputation) ? gift.reputation : []) {
        const row = makeElement("div", "location-npc-gift-rep");
        row.append(makeElement("span", "location-npc-gift-rep-name", localized(rep.name) || rep.faction || ""));
        const delta = Number(rep.delta) || 0;
        row.append(makeElement("span", "location-npc-gift-rep-delta", delta > 0 ? `声望 +${delta}` : "无声望"));
        if (rep.answerText) row.title = localized(rep.answerText);
        rows.push(row);
      }
      // 只用来给 NPC 挂「带剑的人」标记、没有实际赠予内容的条目（如序章按职业开局包），
      // 不生成空的「剧情赠予」段落。
      if (rows.length === before) continue;
    }
    if (!rows.length) return;
    addSection(body, "npcGiftsTitle", rows);
  }

  function renderNpcNote(body, node) {
    const box = makeElement("div", "system-note-box cache-note-box npc-note-box");
    box.contentEditable = "true";
    box.spellcheck = false;
    box.setAttribute("role", "textbox");
    box.setAttribute("aria-multiline", "true");
    box.dataset.placeholder = "点击输入笔记，可直接粘贴图片…";
    body.append(box);
    window.KoronusNotes?.mount?.(box, npcNoteKey(node), 84, localized(node.note));
  }

  // 攻略或原生剧情标注出来的“剧情拾取”点：没有普通 InteractionLoot 坐标，
  // 只能写明章节、区域与对话人，让玩家知道东西在这张图，而不是看到一个名字像坐标一样的空箱子。
  function renderWikiStoryNote(body, node) {
    const source = node && node.source;
    if (!source || !["wiki_story", "native_story"].includes(source.kind)) return;
    const where = [localized(source.chapter), localized(source.place)].filter(Boolean).join(" · ");
    if (where) body.append(makeElement("p", "location-check-name", where));
    const note = localized(source.note);
    if (note) body.append(makeElement("p", "location-empty", note));
  }

  // 书本谜题的四个书架各只认一本书，书名本身看不出归哪一格：
  // 详情面板必须把书架归属写在卡片里，不能只留在左侧列表的一行小字上。
  const BOOK_SHELF_NAMES = {
    BookSell_1: { zh: "亚空间生物", en: "Warp Creatures" },
    BookSell_2: { zh: "人类帝国", en: "the Imperium" },
    BookSell_3: { zh: "神圣审判庭", en: "the Holy Inquisition" },
    BookSell_4: { zh: "亚空间遗物", en: "Warp Relics" },
  };

  function bookShelfName(node) {
    const entry = BOOK_SHELF_NAMES[String((node && node.bookPuzzleShelf) || "")];
    if (!entry) return "";
    return state.language === "en" ? entry.en : entry.zh;
  }

  function renderBookPuzzleHint(body, node) {
    const shelf = bookShelfName(node);
    const note = localized(node.bookPuzzleNote);
    if (!shelf && !note) return;
    const section = makeElement("section", "location-book-hint");
    const head = makeElement("div", "location-book-hint-head");
    head.append(makeElement("span", "location-tag book",
      state.language === "zh" ? "书本谜题" : "Book puzzle"));
    if (shelf) {
      head.append(makeElement("span", "location-book-hint-shelf",
        state.language === "zh" ? `放进「${shelf}」书架` : `Shelve under “${shelf}”`));
    }
    section.append(head);
    if (note) section.append(makeElement("p", "location-book-hint-text", note));
    body.append(section);
  }

  function renderCacheNote(body, node) {
    const box = makeElement("div", "system-note-box cache-note-box");
    box.contentEditable = "true";
    box.spellcheck = false;
    box.setAttribute("role", "textbox");
    box.setAttribute("aria-multiline", "true");
    box.dataset.placeholder = "点击输入笔记，可直接粘贴图片…";
    body.append(box);
    // Same note editor/storage/paste pipeline as the sector system note box.
    window.KoronusNotes?.mount?.(box, cacheNoteKey(node), 84, localized(node.note));
  }

  // 手写书本标记的攻略卡：按步骤分段，末行给跨星系跳转。
  function renderGuide(body, node) {
    const guide = node && node.guide;
    if (!guide || typeof guide !== "object") return;
    const section = makeElement("section", "location-guide");
    const title = localized(guide.title);
    if (title) section.append(makeElement("h3", "detail-section-title", title));
    const intro = localized(guide.intro);
    if (intro) section.append(makeElement("p", "location-guide-intro", intro));
    const steps = Array.isArray(guide.steps) ? guide.steps : [];
    if (steps.length) {
      const list = makeElement("ol", "location-guide-steps");
      steps.forEach((step) => {
        const text = localized(step);
        if (text) list.append(makeElement("li", "location-guide-step", text));
      });
      section.append(list);
    }
    const warning = localized(guide.warning);
    if (warning) section.append(makeElement("p", "location-guide-warning", warning));
    const jump = guide.jump;
    if (jump && jump.id) {
      const wrapper = makeElement("div", "location-detail-actions");
      const button = makeElement("button", "location-action location-landing",
        localized(jump.label) || "跳到对应点位");
      button.type = "button";
      button.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        // 攻略里的跨星系跳转先退出地点视图，回到星图后再平滑定位到目标星系；
        // 不直接打开星系内部，也不替用户选中某个星球或异常点。
        if (jump.kind === "system" || jump.systemId) {
          const systemId = String(jump.systemId || jump.id || "");
          window.KoronusLocation?.close?.();
          if (window.KoronusMap && typeof window.KoronusMap.focusSystem === "function") {
            window.KoronusMap.focusSystem(systemId);
            return;
          }
          open({ kind: "system", id: systemId });
          return;
        }
        open({
          kind: jump.kind || "map",
          id: String(jump.id),
          nodeId: jump.nodeId ? String(jump.nodeId) : undefined,
        });
      });
      wrapper.append(button);
      section.append(wrapper);
    }
    body.append(section);
  }

  // 《梦想与往事》任务链：四个节点共用同一份手记。
  // 只挂在带 questChainId 的节点上，不影响普通战利品箱。
  function archaeologyChainFor(node) {
    if (!node || !node.questChainId) return null;
    const chains = [window.KORONUS_ARCHAEOLOGY_CHAIN, window.KORONUS_WORM_CHAIN, window.KORONUS_ZARKOV_CHAIN];
    for (const chain of chains) {
      if (chain && node.questChainId === chain.id) return chain;
    }
    return null;
  }

  function renderQuestChain(body, node) {
    const chain = archaeologyChainFor(node);
    if (!chain || !Array.isArray(chain.steps) || !chain.steps.length) return;
    const rawStep = Number(node.questStep);
    const current = Number.isFinite(rawStep) ? rawStep : null;
    const section = makeElement("section", "location-quest-chain");
    const head = makeElement("div", "location-quest-chain-head");
    const heading = makeElement("div", "location-quest-chain-heading");
    heading.append(makeElement("span", "location-quest-chain-title", localized(chain.title)));
    heading.append(makeElement("span", "location-quest-chain-subtitle", localized(chain.subtitle)));
    head.append(heading);
    if (current === 0) {
      head.append(makeElement("span", "location-quest-chain-current",
        state.language === "zh" ? "当前 触发" : "Now: trigger"));
    } else if (current) {
      head.append(makeElement("span", "location-quest-chain-current",
        state.language === "zh" ? `当前 ${current}/${chain.steps.length}` : `Now ${current}/${chain.steps.length}`));
    }
    section.append(head);
    const intro = localized(chain.intro);
    if (intro) section.append(makeElement("p", "location-quest-chain-intro", intro));

    const list = makeElement("div", "location-quest-steps");
    if (chain.trigger) {
      const trigger = chain.trigger;
      const row = makeElement("button", `location-quest-step is-trigger${current === 0 ? " is-current" : ""}`);
      row.type = "button";
      row.title = state.language === "zh" ? "跳转到任务触发点" : "Jump to quest trigger";
      row.append(makeElement("span", "location-quest-step-no", state.language === "zh" ? "起" : "S"));
      const copy = makeElement("span", "location-quest-step-copy");
      copy.append(makeElement("span", "location-quest-step-name", localized(trigger.title)));
      copy.append(makeElement("span", "location-quest-step-meta",
        `${localized(trigger.map)} · ${state.language === "zh" ? "触发" : "Trigger"}`));
      const note = localized(trigger.note);
      if (note) copy.append(makeElement("span", "location-quest-step-note", note));
      row.append(copy);
      row.append(makeElement("span", "location-quest-step-go", state.language === "zh" ? "前往 →" : "Go →"));
      row.addEventListener("click", () => focusQuestStep(trigger));
      list.append(row);
    }
    chain.steps.forEach((step) => {
      const isCurrent = Number(step.n) === current;
      const row = makeElement("button", `location-quest-step${isCurrent ? " is-current" : ""}`);
      row.type = "button";
      row.title = state.language === "zh" ? `跳转到第 ${step.n} 步` : `Jump to step ${step.n}`;
      row.append(makeElement("span", "location-quest-step-no", String(step.n).padStart(2, "0")));
      const copy = makeElement("span", "location-quest-step-copy");
      copy.append(makeElement("span", "location-quest-step-name", localized(step.title)));
      const role = step.role === "trigger" ? (state.language === "zh" ? "触发" : "Trigger")
        : step.role === "hook" ? (state.language === "zh" ? "触发" : "Hook")
          : step.role === "final" ? (state.language === "zh" ? "终局" : "Final")
            : step.role === "step" ? (state.language === "zh" ? "步骤" : "Step")
              : (state.language === "zh" ? "线索" : "Clue");
      copy.append(makeElement("span", "location-quest-step-meta", `${localized(step.map)} · ${role}`));
      const note = localized(step.note);
      if (note) copy.append(makeElement("span", "location-quest-step-note", note));
      row.append(copy);
      row.append(makeElement("span", "location-quest-step-go", state.language === "zh" ? "前往 →" : "Go →"));
      row.addEventListener("click", () => focusQuestStep(step));
      list.append(row);
    });
    section.append(list);

    const footnote = localized(chain.footnote);
    if (footnote) section.append(makeElement("p", "location-quest-chain-footnote", footnote));
    body.append(section);
  }

  // 条目芯片：复用悬浮框与装备详情弹窗，储藏点分组与剧情赠礼分组共用。
  function itemChipButton(item, node, options = {}) {
    const equipment = isEquipment(item);
    const consumable = isConsumable(item);
    const button = makeElement("button", `location-item location-item-button${equipment ? " equipment" : ""}${consumable ? " consumable" : ""}`);
    button.type = "button";
    const slot = slotType(item) || localized(item.slot);
    if (slot) button.append(makeElement("span", "location-tag location-tag--slot", slot));
    const cargo = cargoLabel(item);
    if (cargo) button.append(makeElement("span", "location-tag location-tag--cargo", cargo));
    button.append(makeElement("span", "location-item-name", itemName(item), itemTextKey(item), itemName(item)));
    // 储藏物品的份数：拆包数据里的 quantity 是固定掉落数量（如异形造物 4/1/3），
    // 只有多份才显示 ×N，单件保持干净的列表。
    const quantity = Number(item.quantity);
    if (Number.isFinite(quantity) && quantity > 1) {
      button.append(makeElement("span", "location-item-qty", `×${quantity}`));
    }
    const note = itemNoteText(item);
    if (note) button.append(makeElement("span", "location-item-note", note));
    const subject = enrichItem({ ...item });
    const show = () => showItemTooltip(subject, button);
    button.addEventListener("mouseenter", show);
    button.addEventListener("focus", show);
    button.addEventListener("mouseleave", hideItemTooltip);
    button.addEventListener("blur", hideItemTooltip);
    button.addEventListener("click", () => {
      hideItemTooltip();
      if (options.gift) {
        // 赠礼不在节点物品里，findItem 找不到这条 uuid，直接喂一个最小条目，
        // 属性/描述仍由 KORONUS_ITEM_DETAILS 按 uuid 合并。
        openEquipmentById({
          uuid: item.uuid,
          name: item.name,
          type: "equipment",
          equipment: true,
          equipmentType: item.slot || item.equipmentType,
        }, node);
      } else {
        openEquipment(item, node);
      }
    });
    return button;
  }

  // 按职业（或其他分组）各起一行：左侧分组标签，右侧条目芯片流式换行。
  function itemGroupRow(group, node, options = {}) {
    const wrap = makeElement("div", "location-item-group");
    const label = localized(group.label);
    if (label) wrap.append(makeElement("span", "location-item-group-label", label));
    const chips = makeElement("div", "location-item-group-chips");
    (group.items || []).forEach((item) => chips.append(itemChipButton(item, node, options)));
    wrap.append(chips);
    return wrap;
  }

  function renderItems(body, node) {
    const items = previewItems(node);
    // 解谜链的书本标本身不是箱子：没有掉落就不摆"储藏物品/暂无物品数据"，
    // 只写这一步该做什么。
    const questNote = localized(node.questNote);
    if (questNote) {
      const para = makeElement("p", "location-quest-chain-footnote", questNote);
      addSection(body, "questNoteTitle", [para]);
    }
    const groups = Array.isArray(node.itemGroups)
      ? node.itemGroups.filter((group) => group && (group.items || []).length)
      : [];
    if (!items.length && !groups.length && (node.questChainId || node.bookMarker === true)) return;
    const children = groups.length
      ? groups.map((group) => itemGroupRow(group, node, {}))
      : items.map((item) => itemChipButton(item, node, {}));
    addSection(body, "itemsTitle", children);
  }

  function cacheItems(node) {
    const flat = Array.isArray(node.items) ? node.items.filter((item) => item && typeof item === "object") : [];
    const grouped = Array.isArray(node.itemGroups)
      ? node.itemGroups.flatMap((group) => (group && Array.isArray(group.items) ? group.items : []))
      : [];
    return flat.concat(grouped);
  }

  function cargoKey(item) {
    if (!item || !item.cargoType || typeof item.cargoType !== "object") return "";
    return String(item.cargoType.en || item.cargoType.zh || "").trim();
  }

  function itemKey(item) {
    if (!item) return "";
    return String(item.uuid || item.id || item.name?.en || item.name?.zh || itemName(item));
  }

  // ---- category filter -------------------------------------------------
  // Five kinds drive both the map layer and the sidebar list:
  //   equipment  a stash that contains at least one equippable item
  //   misc       a stash with only consumables / cargo / money
  //   npc        an interactive character
  //   enemy      a hostile spawner
  //   hint       the personal annotations the player places by hand
  function kindOf(node) {
    if (!node || typeof node !== "object") return "";
    if (node.type === "enemy") return "enemy";
    if (node.type === "banter") return "banter";
    if (node.type === "npc") return "npc";
    if (node.type === "trap") return "trap";
    if (node.type === "mechanism") return "mechanism";
    if (node.type === "skilldoor") return "door";
    // 传送点（场景之间的门与落点）单独一类，可以整类隐藏
    if (node.type === "entrance") return "entrance";
    if (node.type === "start") return "";
    if (node.type === "marker" || node.type === "annotation") return "hint";
    if (node.type === "door") {
      const loot = Array.isArray(node.loot) ? node.loot : [];
      const items = loot.flatMap((row) => (row && Array.isArray(row.items) ? row.items : []));
      return items.some(isEquipment) ? "equipment" : "misc";
    }
    if (node.type === "cache" || node.type === "loot") {
      return cacheItems(node).some(isEquipment) ? "equipment" : "misc";
    }
    return "";
  }

  function kindVisible(node) {
    const kind = kindOf(node);
    if (!kind) return true;
    return state.kinds[kind] !== false;
  }

  function banterCompanionKey(speaker) {
    if (!speaker || typeof speaker !== "object") return "";
    return String(speaker.short || speaker.en || speaker.zh || "").trim();
  }

  function banterNodeCompanions(node) {
    const map = new Map();
    if (!node || node.type !== "banter") return map;
    (node.items || []).forEach((item) => {
      ((item && item.lines) || []).forEach((line) => {
        const speaker = line && line.speaker;
        const key = banterCompanionKey(speaker);
        if (!key) return;
        if (!map.has(key)) {
          map.set(key, { zh: speaker.zh || speaker.en || key, en: speaker.en || speaker.zh || key });
        }
      });
    });
    return map;
  }

  function banterItemHasCompanion(item, companion) {
    if (!companion) return true;
    return ((item && item.lines) || []).some((line) => banterCompanionKey(line && line.speaker) === companion);
  }

  function banterMatchesCompanion(node, companion = state.banterCompanion) {
    if (!companion || !node || node.type !== "banter") return true;
    return (node.items || []).some((item) => banterItemHasCompanion(item, companion));
  }

  // Shared filter predicate: the landing-map canvas and the cache list must
  // agree on which points are visible.  An enemy is searchable by what it
  // drops, so typing "巫灵护甲" finds the spawner that carries it.
  function nodeSearchItems(node) {
    const items = cacheItems(node);
    const drops = enemyLootDrops(node);
    const doorLoot = node && Array.isArray(node.loot)
      ? node.loot.flatMap((row) => (row && Array.isArray(row.items) ? row.items : []))
      : [];
    return items.concat(drops, doorLoot).filter((item) => item && typeof item === "object");
  }

  function cacheMatchesFilter(node, query) {
    if (!kindVisible(node)) return false;
    if (!banterMatchesCompanion(node)) return false;
    if (!query) return true;
    const values = [
      ...(window.KoronusText?.searchValues(entityTextKey(node), { zh: node.name?.zh, en: node.name?.en }) || []),
      ...nodeSearchItems(node).flatMap((item) => window.KoronusText?.searchValues(itemTextKey(item), item.name) || [itemName(item)]),
      // Story gifts live on the NPC, not in its item list, so "赫卡顿之眼" has to
      // reach 温特斯凯尔 through this extra branch or the sidebar search misses him.
      ...npcGiftItems(node).flatMap((gift) => window.KoronusText?.searchValues(itemTextKey(gift), gift.name) || [itemName(gift)]),
    ];
    if (node.type === "banter") {
      (node.items || []).forEach((item) => {
        if (state.banterCompanion && !banterItemHasCompanion(item, state.banterCompanion)) return;
        if (item && item.title) values.push(item.title.zh || "", item.title.en || "");
        ((item && item.lines) || []).forEach((line) => {
          if (!line) return;
          values.push(line.speaker?.zh || "", line.speaker?.en || "", line.text?.zh || "", line.text?.en || "");
        });
      });
    }
    return values.some((value) => String(value).normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase().includes(query));
  }

  // Every point type obeys the checkbox filter, not only caches.
  function nodeVisibleOnMap(node) {
    if (state.current.kind !== "map") return true;
    const kind = kindOf(node);
    if (!kind) return true;
    if (!banterMatchesCompanion(node)) return false;
    const query = state.cacheSearch.trim().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase();
    if (query) return cacheMatchesFilter(node, query);
    // 解谜书标（如拉杆）是流程指引，不跟随战利品筛选隐藏。
    if (node.bookMarker === true) return true;
    if (state.kinds[kind] !== false) return true;
    // 主线上的传送点（迷宫 ①②③ 与落地出口）就是流程本身，关掉筛选也不藏。
    return kind === "entrance" && node.mainLine === true;
  }

  // Fixed order inside the sidebar list: stashes with equipment first, then
  // plain stashes, then characters, then hostiles. The number shown is the
  // position in the unfiltered cycle so it stays stable while you filter.
  const KIND_ORDER = { equipment: 0, misc: 1, npc: 2, banter: 3, enemy: 4, door: 5, mechanism: 6, trap: 7 };

  // ---- enemy grouping ---------------------------------------------------
  // The game itself names its combat rounds in the scene hierarchy:
  // `Spawners/NPC/1stFight/...`, `Spawners/Enemies/Wave02_Zombie4`,
  // `Encounter1/Drukhari`.  Those names were extracted verbatim into
  // map-enemies.json (`batch` / `batchKind` / `batchIndex` / `group`), so the
  // list can show "第 1 场 · 26 名" without deriving anything from distance.
  // Distance clustering was tried and proved wrong: successive waves stand on
  // the same ground and their bounding boxes overlap by 20-30 m.
  const ENEMY_BATCH_KEYS = {
    fight: "enemyBatchFight",
    wave: "enemyBatchWave",
    encounter: "enemyBatchEncounter",
  };

  function enemyGroupLabel(entity) {
    if (!entity) return "";
    if (entity.batch) {
      const key = ENEMY_BATCH_KEYS[entity.batchKind] || "enemyBatchWave";
      return format(key, { n: entity.batchIndex });
    }
    return typeof entity.group === "string" ? entity.group : "";
  }

  // Keep the authored order: numbered rounds first (1,2,3...), then named
  // containers alphabetically, then anything the scene never grouped.
  function enemyGroupRank(entity) {
    if (!entity) return [2, 0, ""];
    if (entity.batch) return [0, Number(entity.batchIndex) || 0, enemyGroupLabel(entity)];
    if (entity.group) return [1, 0, entity.group];
    return [2, 0, ""];
  }

  // ---- enemy bubbles ----------------------------------------------------
  // 91 pins in the arena are unreadable.  The cluster radius is in SCREEN
  // pixels, so zooming in splits a bubble back into individual pins for free --
  // no zoom threshold to tune, and every map behaves the same way: 聚合只看
  // 屏幕上离得够不够近，不看这张图有没有抽到战斗场次名。
  const ENEMY_BUBBLE_RADIUS = 46;
  const ENEMY_BUBBLE_MIN = 2;

  let bubbleCache = { key: "", mapKey: "", groups: [] };

  function bubbleKey(nodes) {
    const kinds = state.kinds || {};
    return [
      currentMapKey(),
      state.scale.toFixed(3),
      state.cacheSearch.trim(),
      kinds.equipment !== false, kinds.misc !== false,
      kinds.npc !== false, kinds.enemy !== false, kinds.hint !== false,
      kinds.door !== false, kinds.mechanism !== false, kinds.trap !== false,
      nodes.length,
    ].join("|");
  }

  // Groups of enemies that should share one bubble.  Returns groups of >= 2;
  // everything else comes back as a one-element group (a normal pin).
  //
  // 全局规则：只要两个敌人在屏幕上的距离小于气泡半径，就并进同一个气泡，
  // 不再看这张图有没有抽到 batch/group 名字。新地图抽不到分组名时也必须聚合，
  // 否则拉远后同一堆敌人会叠成一片糊掉的图标。分组名只用来给气泡起名：
  // 整簇都来自同一场战斗才显示该场次名，混了就留空。
  function enemyBubbleGroups(nodes, project) {
    const key = bubbleKey(nodes);
    if (bubbleCache.key === key) return bubbleCache.groups;
    const points = nodes.map((node) => project(node));
    const parent = nodes.map((_, index) => index);
    const find = (index) => {
      let root = index;
      while (parent[root] !== root) root = parent[root];
      while (parent[index] !== root) { const next = parent[index]; parent[index] = root; index = next; }
      return root;
    };
    for (let i = 0; i < points.length; i += 1) {
      for (let j = i + 1; j < points.length; j += 1) {
        if (Math.hypot(points[i].x - points[j].x, points[i].y - points[j].y) <= ENEMY_BUBBLE_RADIUS) {
          const a = find(i);
          const b = find(j);
          if (a !== b) parent[b] = a;
        }
      }
    }
    const clusters = new Map();
    nodes.forEach((node, index) => {
      const root = find(index);
      if (!clusters.has(root)) clusters.set(root, []);
      clusters.get(root).push(node);
    });
    const groups = [];
    for (const cluster of clusters.values()) {
      if (cluster.length < ENEMY_BUBBLE_MIN) {
        for (const node of cluster) groups.push({ label: enemyGroupLabel(node), nodes: [node], bubble: false });
        continue;
      }
      const first = enemyGroupLabel(cluster[0]);
      const label = cluster.every((node) => enemyGroupLabel(node) === first) ? first : "";
      groups.push({ label, nodes: cluster, bubble: true, point: null, waveTotal: cluster.length });
    }
    // Stable order so a hovered bubble keeps its identity across redraws.
    groups.sort((a, b) => (a.nodes[0].id < b.nodes[0].id ? -1 : a.nodes[0].id > b.nodes[0].id ? 1 : 0));
    bubbleCache = { key, mapKey: currentMapKey(), groups };
    return groups;
  }

  function enemyClusterProxy(group) {
    if (group.proxy) return group.proxy;
    const first = group.nodes[0];
    group.proxy = {
      type: "enemyCluster",
      id: `cluster-${first.id}`,
      name: group.label || "",
      label: group.label || "",
      nodes: group.nodes,
      px: first.px,
      py: first.py,
      group,
    };
    return group.proxy;
  }

  function clusterOfNode(node) {
    if (!node || node.type !== "enemy") return null;
    for (const group of bubbleCache.groups) {
      if (group.bubble && group.nodes.includes(node)) return group;
    }
    return null;
  }

  function drawEnemyCluster(ctx, group, point) {
    const count = group.nodes.length;
    const hovered = Boolean(state.hovered && clusterOfNode(state.hovered) === group);
    const picked = Boolean(state.selected && group.nodes.includes(state.selected));
    const boss = group.nodes.some((node) => ["Boss", "MiniBoss", "ChapterBoss"].includes(node.difficulty));
    const elite = group.nodes.some((node) => node.difficulty === "Elite");
    const accent = hovered || picked ? "#ffd9cf" : boss ? "#f2836b" : elite ? "#e6a06a" : "#c9705a";
    const radius = 11 + Math.min(6, Math.log2(count) * 2.4);
    ctx.save();
    ctx.shadowColor = accent;
    ctx.shadowBlur = hovered || picked ? 20 : 9;
    ctx.fillStyle = "rgba(38, 14, 11, 0.95)";
    ctx.strokeStyle = accent;
    ctx.lineWidth = hovered || picked ? 2.2 : 1.6;
    ctx.beginPath();
    ctx.arc(point.x, point.y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    // Inner ring reads as "grouped" rather than "one unit".
    ctx.strokeStyle = "rgba(201, 112, 90, 0.45)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(point.x, point.y, radius - 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#ffe6df";
    ctx.font = `700 ${count > 99 ? 10 : 11.5}px ${fontFamily()}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(count), point.x, point.y + 0.5);
    ctx.restore();
    if (hovered || picked) {
      drawNodeLabel(ctx, { text: group.label || t("enemyGroupOther"), key: "", fallback: "" },
        point.x, point.y + radius + 6, accent, true);
    }
  }

  // Returns [{ label, nodes }].  A single group renders as an unlabelled list,
  // so a one-encounter map does not grow a redundant heading.
  function groupEnemies(nodes) {
    const buckets = new Map();
    for (const node of nodes) {
      const label = enemyGroupLabel(node);
      if (!buckets.has(label)) buckets.set(label, []);
      buckets.get(label).push(node);
    }
    if (buckets.size < 2) return [{ label: "", nodes }];
    return [...buckets.entries()]
      .map(([label, groupNodes]) => ({ label, nodes: groupNodes, rank: enemyGroupRank(groupNodes[0]) }))
      .sort((a, b) => a.rank[0] - b.rank[0] || a.rank[1] - b.rank[1]
        || a.rank[2].localeCompare(b.rank[2]))
      .map(({ label, nodes: groupNodes }) => ({ label, nodes: groupNodes }));
  }

  function syncBanterCompanionFilter(entry) {
    if (!dom || !dom.banterFilter || !dom.banterCompanion) return;
    const isMap = Boolean(entry && state.current && state.current.kind === "map");
    const names = new Map();
    if (isMap) {
      mapNodesOf(entry).forEach((node) => {
        if (!node || node.type !== "banter") return;
        banterNodeCompanions(node).forEach((value, key) => {
          if (!names.has(key)) names.set(key, value);
        });
      });
    }
    if (state.banterCompanion && !names.has(state.banterCompanion)) state.banterCompanion = "";
    const show = isMap && names.size > 0;
    dom.banterFilter.hidden = !show;
    if (!show) return;
    const label = dom.banterFilter.querySelector("label");
    if (label) label.textContent = t("banterFilterLabel");
    const select = dom.banterCompanion;
    select.setAttribute("aria-label", t("banterFilterAria"));
    const keys = [...names.keys()].sort((a, b) => localized(names.get(a)).localeCompare(localized(names.get(b)), "zh"));
    const signature = `${state.language}|${state.bilingual ? 1 : 0}|${keys.map((key) => `${key}:${localized(names.get(key))}`).join("|")}`;
    if (select.dataset.signature !== signature) {
      select.replaceChildren();
      const all = makeElement("option", "", t("banterFilterAll"));
      all.value = "";
      select.append(all);
      keys.forEach((key) => {
        const option = makeElement("option", "", localized(names.get(key)));
        option.value = key;
        select.append(option);
      });
      select.dataset.signature = signature;
    }
    select.value = state.banterCompanion;
  }

  function renderCacheList() {
    if (!dom) return;
    const entry = state.current && state.current.entry;
    // 地图页始终显示列表区：即使这一张图什么都没提取到，也要明确告诉玩家"地图为空"，
    // 而不是把整块列表悄悄藏起来，让人误以为筛选/数据坏了。
    const show = Boolean(entry && state.current.kind === "map");
    // 搜索框和战利品列表同属上半区；折叠到 0 时整块一起消失，地图列表才能真正贴到搜索框顶部。
    if (dom.cachePane) dom.cachePane.hidden = !show;
    if (dom.listControls) dom.listControls.hidden = !show;
    if (dom.cacheList) dom.cacheList.hidden = !show;
    if (!show || !dom.cacheList) return;
    const query = state.cacheSearch.trim().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase();
    // Every visible point is listed here, not only stashes: NPCs and hostiles
    // are part of the same sidebar now, so a player can search "巫灵" and find
    // the spawner that drops its armour.
    const allNodes = mapNodesOf(entry).filter((node) => {
      const kind = kindOf(node);
      return kind === "equipment" || kind === "misc" || kind === "npc" || kind === "banter" || kind === "enemy" || kind === "door" || kind === "mechanism" || kind === "trap";
    });
    const position = new Map(allNodes.map((node, index) => [node, index]));
    let caches = allNodes.filter((node) => cacheMatchesFilter(node, query));
    // Hostiles inside their own block are listed strongest-first, then by how
    // much they carry: the same authored seven-step ladder the map uses.
    caches = caches
      .map((node) => ({
        node,
        kind: KIND_ORDER[kindOf(node)] ?? 9,
        rank: kindOf(node) === "enemy" ? enemySortRank(node) : null,
        index: position.get(node) ?? 0,
      }))
      .sort((a, b) => a.kind - b.kind
        || (a.rank && b.rank ? (b.rank[0] - a.rank[0] || b.rank[1] - a.rank[1]) : 0)
        || a.index - b.index)
      .map((row) => row.node);
    dom.cacheList.replaceChildren();
    // Enemies whose scene names a combat round are listed under that round's
    // heading, so a 3-wave arena reads as 3 fights instead of 91 identical rows.
    const enemyGroupHeads = new Map();
    for (const group of groupEnemies(caches.filter((node) => kindOf(node) === "enemy"))) {
      if (!group.label) continue;
      enemyGroupHeads.set(group.nodes[0], group);
    }
    caches.forEach((node) => {
      const kind = kindOf(node);
      const groupHead = enemyGroupHeads.get(node);
      if (groupHead) {
        const head = makeElement("div", "location-cache-group");
        head.append(makeElement("span", "location-cache-group-name", groupHead.label));
        head.append(makeElement("span", "location-cache-group-count",
          format("enemyGroupCount", { n: groupHead.nodes.length })));
        dom.cacheList.append(head);
      }
      const card = makeElement("button", `location-cache-card${node.hidden === true ? " hidden-cache" : ""}${node === state.selected ? " active" : ""}`);
      card.type = "button";
      card.dataset.cacheId = node.id;
      card.dataset.kind = kind;
      // kindOf() collapses a door into equipment/misc for filtering, so the raw
      // node type is kept separately for tests and for CSS hooks.
      card.dataset.nodeType = node.type || "";
      const heading = makeElement("span", "location-cache-heading");
      const orderText = node.bookMarkerStoryIndex === true && node.bookMarkerBadge != null
        ? String(node.bookMarkerBadge)
        : String((position.get(node) ?? 0) + 1).padStart(2, "0");
      const number = makeElement("span", "location-cache-number", orderText);
      if (node.bookMarkerStoryIndex === true) {
        number.classList.add("story-index");
        if (node.bookMarkerColor === "red") number.style.color = "#e08a86";
        else if (node.bookMarkerColor === "blue") number.style.color = "#8bc9ef";
      }
      heading.append(number);
      heading.append(makeElement("span", "", entityName(node, "unknownName"), entityTextKey(node), entityName(node, "unknownName")));
      if (node.hidden === true) heading.append(makeElement("span", "location-tag hidden", t("hiddenShort")));
      if (node.bookMarkerStoryIndex === true) {
        const indexTag = localized(node.bookMarkerTag)
          || (state.language === "zh" ? "剧情索引" : "Story index");
        heading.append(makeElement("span", "location-tag book", indexTag));
      } else if (node.bookPuzzle === true || node.bookMarker === true) {
        const tagOverride = localized(node.bookMarkerTag);
        const markerTag = tagOverride || (node.bookMarkerIcon === "arrow"
          ? (state.language === "zh" ? "目标箭头" : "Target arrow")
          : node.bookMarkerIcon === "square"
            ? (state.language === "zh" ? "非判定块" : "Unchecked")
            : (state.language === "zh" ? "解谜书" : "Puzzle"));
        heading.append(makeElement("span", "location-tag book", markerTag));
      }
      if (node.potionPuzzle === true) {
        heading.append(makeElement("span", "location-tag potion",
          state.language === "zh"
            ? (node.potionPuzzleRole === "mix" ? "药剂合成" : "药剂谜题")
            : (node.potionPuzzleRole === "mix" ? "Brewing" : "Reagent puzzle")));
      }
      if (kind === "banter") {
        heading.append(makeElement("span", "location-tag banter",
          state.language === "zh" ? "闲聊" : "Banter"));
      }
      card.append(heading);
      if (node.questTrigger === true || node.questStep != null || node.storyBook === true) {
        const questTags = makeElement("span", "location-cache-quest-tags");
        if (node.questTrigger === true || Number(node.questStep) === 0) {
          questTags.append(makeElement("span", "location-tag quest-trigger",
            state.language === "zh" ? "任务触发" : "Quest trigger"));
        } else if (node.questStep) {
          const total = Number(node.questStepTotal) || 0;
          questTags.append(makeElement("span", "location-tag quest",
            state.language === "zh"
              ? `第 ${node.questStep}${total ? `/${total}` : ""} 步`
              : `Step ${node.questStep}${total ? `/${total}` : ""}`));
        }
        if (node.storyBook === true) {
          questTags.append(makeElement("span", "location-tag quest-book", state.language === "zh" ? "剧情书" : "Story book"));
        }
        card.append(questTags);
      }
      if (node.type === "trap" || node.type === "skilldoor" || node.type === "mechanism") {
        const point = node.skillCheck || {};
        card.append(makeElement("span", "location-cache-items location-enemy-meta", skillPointCheckText(point)));
      } else if (node.type === "door") {
        const directMapId = doorDirectMapId(node);
        if (directMapId) {
          card.append(makeElement("span", "location-cache-items location-enemy-meta", t("enterMap")));
        } else {
          const lootCount = (node.loot || []).reduce((sum, row) => sum + ((row && row.items) || []).length, 0);
          card.append(makeElement("span", "location-cache-items location-enemy-meta",
            [format("doorLootCount", { count: lootCount }), (node.enemies || []).length ? format("doorEnemyCount", { count: (node.enemies || []).length }) : "", (node.npcs || []).length ? format("doorNpcCount", { count: (node.npcs || []).length }) : ""]
              .filter(Boolean).join(" · ")));
        }
      } else if (kind === "banter") {
        const allItems = Array.isArray(node.items) ? node.items : [];
        const total = allItems.length;
        const count = state.banterCompanion
          ? allItems.filter((item) => banterItemHasCompanion(item, state.banterCompanion)).length
          : total;
        const meta = state.language === "zh"
          ? (state.banterCompanion ? `${count} / ${total} 条闲聊` : `${total} 条闲聊`)
          : (state.banterCompanion ? `${count} / ${total} banter lines` : `${total} banter lines`);
        card.append(makeElement("span", "location-cache-items location-banter-meta", meta));
      } else if (kind === "enemy") {
        card.append(makeElement("span", "location-cache-items location-enemy-meta",
          [...difficultyFacts(node.difficulty), node.maxHP ? `${node.maxHP} HP` : "",
            (enemyLootDrops(node).length ? format("doorDropCount", { count: enemyLootDrops(node).length }) : "")]
            .filter(Boolean).join(" · ")));
      } else if (kind === "npc") {
        card.append(makeElement("span", "location-cache-items location-npc-meta", t("npcTag")));
      } else {
        const items = previewItems(node);
        if (!items.length && node.potionPuzzle === true) {
          // 试剂瓶/合成台本身没有战利品清单，备注在下面单独渲染。
        } else if (!items.length) {
          // 独立书本标（如拉杆）没有战利品清单，不显示“暂无物品数据”。
          if (node.bookMarker !== true) {
            card.append(makeElement("span", "location-cache-items location-empty", t("emptyCache")));
          }
        } else {
          const list = makeElement("span", "location-cache-items");
          items.slice(0, 2).forEach((item) => {
            const equipment = isEquipment(item);
            const consumable = isConsumable(item);
            const chip = makeElement("span", `location-cache-item${equipment ? " equipment clickable" : ""}${consumable ? " consumable" : ""}`, `${equipment ? "◆" : "·"} ${itemName(item)}`, itemTextKey(item), itemName(item));
            if (equipment) {
              chip.addEventListener("click", (event) => {
                event.stopPropagation();
                openEquipment(item, node);
              });
            }
            list.append(chip);
          });
          card.append(list);
        }
        if (node.bookPuzzle === true && node.bookPuzzleNote) {
          card.append(makeElement("span", "location-cache-items location-book-note",
            node.bookPuzzleNote[state.language] || node.bookPuzzleNote.zh));
        }
        if (node.potionPuzzle === true && node.potionPuzzleNote) {
          const note = potionPuzzleNoteNode(node);
          if (note) card.append(note);
        }
      }
      card.addEventListener("click", () => {
        selectNode(node);
        // A door with its own map and no separate contents opens the map directly;
        // otherwise its content lives in the popover.
        if (node.type === "door") {
          const directMapId = doorDirectMapId(node);
          if (directMapId) {
            dom.doorPopover.hidden = true;
            open({ kind: "map", id: directMapId });
          } else {
            openDoorPopover(node, card.getBoundingClientRect());
          }
        } else if (node.type === "entrance" && node.targetMapId) {
          open({ kind: "map", id: node.targetMapId });
        }
      });
      dom.cacheList.append(card);
    });
    if (!caches.length) {
      dom.cacheList.append(makeElement("p", "location-empty location-map-empty", t("mapEmpty")));
    }
    if (dom.listCount) dom.listCount.textContent = `${caches.length} / ${allNodes.length}`;
  }

  function statByName(item, names) {
    const stats = Array.isArray(item?.stats) ? item.stats : [];
    const wanted = new Set(names.map((value) => value.toLowerCase()));
    for (const stat of stats) {
      if (!stat) continue;
      const en = String(stat.name?.en || "").toLowerCase();
      const zh = String(stat.name?.zh || "").toLowerCase();
      const key = String(stat.key || "").toLowerCase();
      if (wanted.has(en) || wanted.has(zh) || wanted.has(key)) return stat;
    }
    return null;
  }

  // Native blueprint details resolved offline (item-details.js). Merchant stock
  // and some cached loot rows only carry a summary, so stats/description/etc.
  // are merged in here; fields already present on the row always win.
  function detailsRecord(item) {
    const id = String(item?.uuid || item?.id || "").toLowerCase();
    const map = (window.KORONUS_ITEM_DETAILS || {}).items || {};
    return map[id] || null;
  }

  // Full equipment library index: uuid -> { top, sub } breadcrumb, built once
  // from the categorized catalog dataset.
  let catalogIndexCache = null;
  function catalogIndex() {
    if (catalogIndexCache) return catalogIndexCache;
    const map = {};
    const categories = (window.KORONUS_EQUIPMENT_CATALOG || {}).categories || [];
    categories.forEach((top) => {
      (top.subcategories || []).forEach((sub) => {
        (sub.items || []).forEach((entry) => {
          map[String(entry.uuid).toLowerCase()] = { top: top.name, sub: sub.name, topId: top.id, subId: sub.id };
        });
      });
    });
    catalogIndexCache = map;
    return map;
  }

  function catalogOf(item) {
    const id = String(item?.uuid || item?.id || "").toLowerCase();
    return catalogIndex()[id] || null;
  }

  // Native rarity -> extracted native slot frame sprite.
  function rarityOf(item) {
    const id = String(item?.uuid || item?.id || "").toLowerCase();
    return ((window.KORONUS_ITEM_RARITY || {}).rarity || {})[id] || "";
  }

  function frameForRarity(rarity) {
    const map = {
      Unique: "frame-unique",
      Pattern: "frame-pattern",
      Notable: "frame-notable",
      Trash: "frame-trash",
      Quest: "frame-quest",
      Lore: "frame-lore",
      Common: "frame-common",
    };
    return map[rarity] || "frame-common";
  }

  function enrichItem(item) {
    if (!item || typeof item !== "object") return item;
    const record = detailsRecord(item);
    if (!record) return item;
    const merged = { ...item };
    ["stats", "description", "effects", "overdrive", "requirements", "attacks", "equipmentType", "cargoType", "cargoVolumePercent", "blueprintType", "dlc", "dlcTier", "embedAbilityDetails", "hands", "holding"].forEach((field) => {
      const current = merged[field];
      // Empty objects must count as empty too: map/quest item rows often carry
      // `description: {}` / `effects: {}` as placeholders, and treating those as
      // "already present" blocks the native detail record from filling them in.
      const empty = Array.isArray(current)
        ? !current.length
        : current === undefined || current === null || current === "" ||
          (typeof current === "object" && !Object.keys(current).length);
      if (empty && record[field] !== undefined && record[field] !== null) merged[field] = record[field];
    });
    if (!merged.name && record.name) merged.name = record.name;
    return merged;
  }

  // 植入物（Augmentation）在游戏里分成「正面效果 / 负面效果 / 电激（镀锌）能力」三段，
  // 而且效果名就是植入物名本身，当标签用会变成「XX：XX」。这里统一只留段落名。
  function isImplantItem(item) {
    if (!item) return false;
    return /BlueprintItemAugment|植入物|Augmentation/i.test(
      `${item.blueprintType || ""} ${localized(item.equipmentType) || ""}`,
    );
  }

  function implantSections(item) {
    if (!isImplantItem(item)) return null;
    const effects = (Array.isArray(item.effects) ? item.effects : [])
      .filter((effect) => effect && gameText(effect.description));
    const overdrive = item.overdrive && gameText(item.overdrive.description) ? item.overdrive : null;
    if (!effects.length && !overdrive) return null;
    return [
      effects[0] ? { label: t("positiveEffect"), body: effects[0].description, cls: "is-positive" } : null,
      effects[1] ? { label: t("negativeEffect"), body: effects[1].description, cls: "is-negative" } : null,
      overdrive ? { label: t("overdriveEffect"), body: overdrive.description, cls: "is-overdrive" } : null,
    ].filter(Boolean);
  }

  function implantSectionNode(section, className, bodyClass) {
    const wrap = makeElement("section", className);
    wrap.classList.add(section.cls);
    wrap.append(makeElement("h3", "", section.label));
    const para = makeElement("p", bodyClass);
    appendRichText(para, section.body);
    wrap.append(para);
    return wrap;
  }

  // 审判庭图章这类装备把整套能力嵌在描述里（{g|f:<abilityId>}名字{/g}）。
  // 装备框原本只给一句「可以使用 XX 能力」，具体光环数值得再去悬停那个词条
  // 链接才看得到；这里把被引用的能力正文直接摊进装备框和悬浮框。
  // 只对数据里标了 embedAbilityDetails 的条目生效，避免给每把带能力链接的
  // 武器都塞一大段正文。
  const EMBEDDED_ABILITY_RE = /\{g\|f:([0-9a-f]{32})\}([\s\S]*?)\{\/g\}|\{f:([0-9a-f]{32})\}([\s\S]*?)\{\/f\}/gi;

  function embeddedAbilities(item) {
    if (!item || !item.embedAbilityDetails) return [];
    const raw = localized(item.description);
    if (!raw) return [];
    const glossary = (window.KORONUS_GLOSSARY || {}).abilities || {};
    const seen = new Set();
    const out = [];
    EMBEDDED_ABILITY_RE.lastIndex = 0;
    let m;
    while ((m = EMBEDDED_ABILITY_RE.exec(raw))) {
      const key = String(m[1] || m[3] || "").toLowerCase();
      if (!key || seen.has(key)) continue;
      const entry = glossary[key];
      if (!entry || !localized(entry.description)) continue;
      seen.add(key);
      out.push(entry);
    }
    return out;
  }

  // 原生能力正文一行一个 "- <indent=5%>…"，换成项目里通行的圆点行首。
  function embeddedAbilityBody(description) {
    return String(description || "").replace(/-\s*<indent[^>]*>/gi, "• ");
  }

  function appendEmbeddedAbilities(container, item, sectionClass, bodyClass) {
    const entries = embeddedAbilities(item);
    if (!entries.length) return false;
    entries.forEach((entry) => {
      const section = makeElement("section", sectionClass);
      const name = localized(entry.name);
      section.append(makeElement("h3", "", name ? `${t("embeddedAbility")} · ${name}` : t("embeddedAbility")));
      const para = makeElement("p", bodyClass);
      // 能力正文是逐行条目，段落里要保留换行，否则几条效果会连成一大坨。
      para.style.whiteSpace = "pre-line";
      appendRichText(para, embeddedAbilityBody(localized(entry.description)));
      section.append(para);
      container.append(section);
    });
    return true;
  }

  // Native attack categories mapped to extracted UI fallback sprites. The real
  // ability sprite (keyed by ability guid under icons/abilities) wins when present.
  const ATTACK_TYPE_ICONS = {
    SingleShot: "SingleShot",
    Burst: "BurstFire",
    RapidFire: "RateOfFire-icon",
    SuppressiveFire: "RateOfFire-icon",
    Reload: "Rapid_Reload",
  };

  function attackModesOf(item) {
    const rangeStat = statByName(item, ["Range", "射程", "范围", "最大射程"]);
    const rangeLabel = displayValue(rangeStat?.value);

    // Structured attacks resolved from native BlueprintAbility references.
    const structured = Array.isArray(item.attacks) ? item.attacks.filter((a) => a && a.name) : [];
    if (structured.length) {
      return structured.map((attack) => ({
        icon: ATTACK_TYPE_ICONS[attack.type] || "",
        type: attack.type,
        ability: attack.ability || "",
        label: localized(attack.name) || displayValue(attack.name),
        ap: attack.ap || "",
        range: rangeLabel,
        pattern: attack.pattern || null,
      }));
    }

    // Fallback: parse the legacy Attack stat text, e.g.
    // "Single Shot (1 AP); Burst (2 AP); Reload (3 AP)".
    const attackStat = statByName(item, ["Attack", "攻击"]);
    const attackText = attackStat ? displayValue(attackStat.value) : "";
    const segments = attackText.split(/[;；]/).map((value) => value.trim()).filter(Boolean);
    const ATTACK_ICONS = [
      [/single\s*shot|单发射击/i, "SingleShot"],
      [/burst|连发/i, "BurstFire"],
      [/area|范围|aoe/i, "Range-icon"],
      [/suppress|压制/i, "RateOfFire-icon"],
      [/rapid|快速/i, "RateOfFire-icon"],
      [/reload|装填|重新装填/i, "Rapid_Reload"],
    ];
    const modes = [];
    segments.forEach((segment) => {
      const apMatch = segment.match(/[（(]([^）)]*)[）)]/);
      const label = segment.replace(/[（(][^）)]*[）)]\s*$/, "").trim();
      let icon = "";
      for (const [pattern, name] of ATTACK_ICONS) {
        if (pattern.test(segment)) { icon = name; break; }
      }
      if (!label) return;
      modes.push({ icon, ability: "", label, ap: apMatch ? apMatch[1].trim() : "", range: rangeLabel });
    });
    return modes;
  }

  // Ability sprite from the native ability blueprint, falling back to the
  // generic category UI icon when no ability sprite was extracted.
  function attackIconImg(mode, className) {
    const fallback = mode.icon ? iconImg(mode.icon, className) : null;
    if (!mode.ability) return fallback;
    const img = document.createElement("img");
    img.className = className || "equipment-attack-icon";
    img.alt = "";
    img.loading = "lazy";
    img.src = `assets/icons/abilities/${mode.ability}.png`;
    if (fallback) img.addEventListener("error", () => { img.src = fallback.src; });
    return img;
  }

  // Procedural shape when the pattern blueprint ships no explicit cells:
  // Ray = straight line forward, Cone = forward wedge, Circle = radius disc.
  function proceduralCells(pattern) {
    const type = (pattern && pattern.type) || "";
    const radius = Math.min(Number(pattern && pattern.radius) || 0, 3);
    const out = [[0, 0]];
    if (type === "Ray") {
      for (let k = 1; k <= radius; k++) out.push([0, k]);
    } else if (type === "Cone" || type === "Sector") {
      const half = ((Number(pattern.angle) || 30) / 2) * Math.PI / 180;
      for (let dy = 1; dy <= radius; dy++) {
        for (let dx = -radius; dx <= radius; dx++) {
          if (Math.atan2(Math.abs(dx), dy) <= half) out.push([dx, dy]);
        }
      }
    } else if (type === "Circle") {
      for (let dy = -radius; dy <= radius; dy++) {
        for (let dx = -radius; dx <= radius; dx++) {
          if (dx * dx + dy * dy <= radius * radius) out.push([dx, dy]);
        }
      }
    }
    return out;
  }

  // Bounds follow the actual affected cells; directional wedges / lines keep
  // the origin (red self cell) on their own bottom row instead of being padded
  // out to a symmetric square.
  function patternBounds(cells) {
    const xs = cells.map((c) => c[0]);
    const ys = cells.map((c) => c[1]);
    return {
      minX: Math.min(...xs), maxX: Math.max(...xs),
      minY: Math.min(...ys), maxY: Math.max(...ys),
    };
  }

  const GENERATED_PATTERN = { Ray: 1, Cone: 1, Circle: 1, Sector: 1 };

  function patternGlyph(pattern) {
    const wrap = document.createElement("span");
    wrap.className = "cd-pattern";
    const grid = document.createElement("span");
    grid.className = "cd-pattern-grid";
    const type = (pattern && pattern.type) || "";
    let cells = Array.isArray(pattern && pattern.cells) ? pattern.cells : [];
    // Ray/Cone/Circle/Sector shapes are generated by the engine from type +
    // radius + angle; any leftover blueprint cells are a stale generic cross.
    if (GENERATED_PATTERN[type]) cells = proceduralCells(pattern);
    else if (!cells.length) cells = proceduralCells(pattern);
    if (cells.length) {
      const b = patternBounds(cells);
      grid.style.setProperty("--cols", b.maxX - b.minX + 1);
      grid.style.setProperty("--rows", b.maxY - b.minY + 1);
      const hit = new Set(cells.map((c) => `${c[0]},${c[1]}`));
      for (let y = b.maxY; y >= b.minY; y--) {
        for (let x = b.minX; x <= b.maxX; x++) {
          const cell = document.createElement("i");
          const key = `${x},${y}`;
          cell.className = hit.has(key) ? "on" : "off";
          if (x === 0 && y === 0) cell.classList.add("center");
          grid.append(cell);
        }
      }
    }
    wrap.append(grid);
    return wrap;
  }

  // Range indicator badge shown next to the ability icon for area (AOE) attacks.
  function attackBadgeImg(mode) {
    return mode.type === "AOE" ? patternGlyph(mode.pattern) : null;
  }

  // Attack mode name becomes a hoverable ability link when the referenced
  // BlueprintAbility/Feature exists in the glossary dataset.
  function attackLabelNode(mode) {
    const key = mode.ability ? String(mode.ability).toLowerCase() : "";
    const entry = key ? GLOSS.abilities[key] : null;
    if (entry) {
      const span = document.createElement("span");
      span.className = "cd-link cd-link-ability";
      span.dataset.kind = "ability";
      span.dataset.key = key;
      span.textContent = mode.label;
      return span;
    }
    return makeElement("strong", "", mode.label);
  }

  // Ability icon wrapped as a glossary anchor: hovering the icon opens the
  // same ability tooltip as the linked name (modal rows and item tooltip).
  function attackIconAnchor(mode) {
    const anchor = document.createElement("span");
    const key = mode.ability ? String(mode.ability).toLowerCase() : "";
    const entry = key ? GLOSS.abilities[key] : null;
    if (entry) {
      anchor.className = "cd-link cd-link-ability";
      anchor.dataset.kind = "ability";
      anchor.dataset.key = key;
    } else {
      anchor.className = "cd-ability-anchor";
    }
    const icon = attackIconImg(mode, "equipment-attack-icon");
    if (icon) anchor.append(icon);
    return anchor;
  }

  // Stats already surfaced in the hero / metric / attack rows; secondary stats
  // (armour, deflection, evasion penalty, dodge penetration, …) fall back to a
  // plain name: value list so armour / accessories still show real attributes.
  function secondaryStats(item) {
    const shown = new Set([
      "damage", "penetration", "rate of fire", "recoil", "后坐力", "max distance", "射程", "max ammo",
      "attack", "攻击", "weapon", "武器", "range", "范围",
    ]);
    return (Array.isArray(item.stats) ? item.stats : []).filter((stat) => {
      const en = String(stat.name?.en || "").toLowerCase();
      const zh = String(stat.name?.zh || "").toLowerCase();
      return !shown.has(en) && !shown.has(zh);
    });
  }

  function normalizeStat(stat) {
    const en = String(stat.name?.en || "").toLowerCase();
    const zh = String(stat.name?.zh || "");
    let label = localized(stat.name);
    let value = displayValue(stat.value);
    if (en === "penetration" || zh === "穿透") label = t("penetration");
    if (en === "dodge penetration" || en === "dodge reduction" || zh === "闪避穿透" || zh === "闪避减免") label = t("dodgeReduction");
    if ((en === "penetration" || en === "dodge penetration" || en === "dodge reduction") && value && !value.includes("%")) value = `${value}%`;
    return { label, value };
  }

  function appendSecondaryStats(container, item, sectionClass) {
    const rows = secondaryStats(item);
    if (!rows.length) return false;
    const section = makeElement("section", sectionClass || "equipment-section");
    rows.forEach((stat) => {
      const row = makeElement("div", "equipment-effect");
      const { label, value } = normalizeStat(stat);
      if (label) row.append(makeElement("strong", "", `${label}: `));
      row.append(document.createTextNode(value));
      section.append(row);
    });
    container.append(section);
    return true;
  }

  function iconImg(name, className) {
    const img = document.createElement("img");
    img.className = className || "equipment-icon";
    img.src = `assets/icons/ui/${name}.png`;
    img.alt = "";
    img.loading = "lazy";
    return img;
  }

  // Native item sprite for an equipment/loot record, from the extracted icon
  // map. Falls back to the ranged/melee type icon when no sprite was found.
  function itemIconImg(item, fallbackName, className) {
    const map = (window.MERCHANT_ITEM_ICONS || {}).icons || {};
    const id = String(itemKey(item) || item?.uuid || item?.id || "").toLowerCase();
    // The extracted icon files are named by UUID.  The merchant icon table only
    // covers vendor stock, so cache/enemy-only gear used to fall back to the
    // generic ranged/melee glyph even though its sprite existed on disk.
    const direct = /^[0-9a-f]{32}$/.test(id) ? `assets/icons/items/${id}.png` : "";
    const src = map[id] || map[id.toUpperCase()] || direct || (item && item.icon);
    const img = document.createElement("img");
    img.className = className || "equipment-portrait-icon";
    img.alt = "";
    img.loading = "lazy";
    if (src) {
      img.src = /^(https?:|data:|assets\/)/.test(src) ? src : `assets/icons/items/${src}.png`;
      img.addEventListener("error", () => { img.src = `assets/icons/ui/${fallbackName}.png`; });
    } else {
      img.src = `assets/icons/ui/${fallbackName}.png`;
    }
    return img;
  }

  // ---- floating equipment windows (multiple can stay open at once) ------
  const equipmentWindows = [];

  function makeDraggable(card, header) {
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let originX = 0;
    let originY = 0;
    header.style.cursor = "grab";
    header.addEventListener("pointerdown", (event) => {
      // The title block is for reading and copying the name/type/tags. Only the
      // header's remaining chrome (or the portrait gap) starts a drag.
      if (event.target.closest("button, a, .equipment-portrait, .equipment-title-block")) return;
      dragging = true;
      const rect = card.getBoundingClientRect();
      originX = rect.left;
      originY = rect.top;
      startX = event.clientX;
      startY = event.clientY;
      card.setPointerCapture?.(event.pointerId);
      header.style.cursor = "grabbing";
    });
    // 捕获后事件的 target 会变成 card，move/up 必须挂在捕获元素上；
    // 挂在 header 上会在松开鼠标后收不到 pointerup，导致继续跟手拖动。
    card.addEventListener("pointermove", (event) => {
      if (!dragging) return;
      card.style.transform = "none";
      card.style.left = `${originX + event.clientX - startX}px`;
      card.style.top = `${originY + event.clientY - startY}px`;
    });
    const endDrag = (event) => {
      if (!dragging) return;
      dragging = false;
      header.style.cursor = "grab";
      if (event?.pointerId != null && card.hasPointerCapture?.(event.pointerId)) {
        card.releasePointerCapture(event.pointerId);
      }
    };
    card.addEventListener("pointerup", endDrag);
    card.addEventListener("pointercancel", endDrag);
    card.addEventListener("lostpointercapture", endDrag);
  }

  function closeEquipmentWindow(entry) {
    const index = equipmentWindows.indexOf(entry);
    if (index >= 0) equipmentWindows.splice(index, 1);
    entry.wrap.remove();
  }

  function buildEquipmentWindow(item) {
    const template = dom.equipmentModal;
    const card = template.querySelector(".equipment-modal").cloneNode(true);
    const wrap = makeElement("div", "equipment-float equipment-window");
    wrap.appendChild(card);

    const q = (sel) => card.querySelector(sel);
    const els = {
      card,
      wrap,
      name: q("#equipmentName"),
      tags: q("#equipmentTags"),
      subtitle: q("#equipmentSubtitle"),
      portrait: q("#equipmentPortrait"),
      primary: q("#equipmentPrimary"),
      metrics: q("#equipmentMetrics"),
      attacks: q("#equipmentAttacks"),
      body: q("#equipmentBody"),
      origins: q("#equipmentOrigins"),
      close: q("#equipmentClose"),
      favorite: q("#equipmentFavorite"),
      annotate: q("#equipmentAnnotate"),
    };

    const index = equipmentWindows.length;
    card.style.transform = `translate(calc(-50% + ${index * 26}px), calc(-50% + ${index * 26}px))`;

    const entry = { wrap, els, item, locate: null };
    els.close.addEventListener("click", () => closeEquipmentWindow(entry));
    els.favorite.addEventListener("click", () => {
      window.KoronusFavorites?.toggle(`item:${itemKey(entry.item)}`);
      updateFavoriteButton(els.favorite, `item:${itemKey(entry.item)}`);
    });
    els.annotate.addEventListener("click", (event) => {
      if (entry.locate) {
        const target = entry.locate;
        closeEquipment();
        window.KoronusLocation?.open?.({ kind: target.kind, id: target.id, nodeId: target.nodeId });
        return;
      }
      const rect = event.currentTarget.getBoundingClientRect();
      openAnnotation(`item:${itemKey(entry.item)}`, itemName(entry.item), rect.left, rect.bottom + 8);
    });
    const header = card.querySelector(".equipment-card-header");
    if (header) makeDraggable(card, header);

    document.body.appendChild(wrap);
    equipmentWindows.push(entry);
    return entry;
  }

  // Native weapon header tags. `Weapon` is exported as
  // "family / range / classification" (e.g. 链锯 / 近战 / 长剑,
  // 异种 / 步枪 / 电弧步枪). Use only those native segments; drop generic
  // range words such as 步枪/手枪/重型, and do not invent a third tag.
  const WEAPON_RANGE_WORDS = new Set(["近战", "远程", "步枪", "手枪", "重型", "投掷", "范围武器"]);
  const WEAPON_CLASS_LABELS = {
    "电弧步枪": "电弧",
    "长剑": "长剑",
    "短刀": "短刀",
    "锤": "锤",
    "霰弹枪": "霰弹枪",
    "狙击枪": "狙击枪",
    "灵能杖": "灵能杖",
    "丝网枪": "丝网枪",
    "范围武器": "范围武器",
  };
  const WEAPON_GENERIC_CLASSES = new Set(["步枪", "手枪", "重型", "近战", "远程"]);

  // 护甲类型来自蓝图缓存 BlueprintItemArmor.m_Type 指向的
  // BlueprintArmorType.m_Category（Light / Medium / Heavy / Power）。
  const ARMOR_TYPES = window.KORONUS_ITEM_ARMOR_TYPES || {};
  const ARMOR_TYPE_LABELS = {
    Light: { zh: "轻甲", en: "Light Armour" },
    Medium: { zh: "中甲", en: "Medium Armour" },
    Heavy: { zh: "重甲", en: "Heavy Armour" },
    Power: { zh: "动力装甲", en: "Power Armour" },
  };

  function armorTypeFromText(value) {
    const text = String(value || "");
    const en = state.language === "en";
    if (/动力|power/i.test(text)) return en ? "Power Armour" : "动力装甲";
    if (/轻|light/i.test(text)) return en ? "Light Armour" : "轻甲";
    if (/中|medium/i.test(text)) return en ? "Medium Armour" : "中甲";
    if (/重|heavy/i.test(text)) return en ? "Heavy Armour" : "重甲";
    return "";
  }

  function nativeArmorTag(item) {
    const id = String(item?.uuid || item?.id || "").toLowerCase();
    const type = ARMOR_TYPES[id];
    const names = ARMOR_TYPE_LABELS[type];
    if (names) return state.language === "en" ? names.en : names.zh;
    // 少数商人行只带笼统的“护甲 / 重型护甲”，退回文本里的甲型。
    const slot = localized(item?.equipmentType);
    const detailSlot = localized(detailsRecord(item)?.equipmentType);
    if (!/护甲|装甲|armour|armor/i.test(slot) && !/护甲|装甲|armour|armor/i.test(detailSlot)) return "";
    return armorTypeFromText(slot) || armorTypeFromText(detailSlot);
  }

  function nativeWeaponTags(item) {
    const weaponText = displayValue(statByName(item, ["Weapon", "武器"])?.value).trim();
    if (!weaponText) return [];
    const parts = weaponText.split(/\s*\/\s*/).map((part) => part.trim()).filter(Boolean);
    const rangeText = displayValue(statByName(item, ["Range", "射程", "范围", "最大射程"])?.value);
    let range = /近战/.test(rangeText) ? "近战武器" : /远程/.test(rangeText) ? "远程武器" : "";
    const rangeWord = parts.find((part) => WEAPON_RANGE_WORDS.has(part)) || "";
    if (!range && rangeWord) range = rangeWord === "近战" ? "近战武器" : "远程武器";

    let family = parts[0] === rangeWord ? "" : parts[0] || "";
    if (["原始", "无", "None"].includes(family)) family = "";

    let cls = "";
    const rangeIndex = rangeWord ? parts.indexOf(rangeWord) : -1;
    if (rangeIndex >= 0) cls = parts.slice(rangeIndex + 1).join("");
    else if (parts.length >= 3) cls = parts[2];
    cls = WEAPON_CLASS_LABELS[cls] || cls;
    if (WEAPON_GENERIC_CLASSES.has(cls)) cls = "";

    // A few native rows omit the classification even though the weapon's own
    // display name states the form (e.g. 链锯斧 = Chain / Melee). Only fill in
    // forms that are explicit in the item name, never a family tag.
    if (!cls) {
      const name = itemName(item);
      if (/斧/.test(name)) cls = "斧";
      else if (/锤/.test(name)) cls = "锤";
      else if (/剑/.test(name)) cls = "长剑";
      else if (/短刀|匕首/.test(name)) cls = "短刀";
    }

    const tags = range === "远程武器" && family && cls
      ? [range, cls, family]
      : [range, family, cls];
    return [...new Set(tags.filter(Boolean))];
  }

  // 单手 / 双手：只用于给标签上色，不参与文案。
  function handsTagClass(item) {
    const holding = item && item.holding;
    if (holding === "OneHanded") return "is-hands-one";
    if (holding === "TwoHanded") return "is-hands-two";
    const zh = item && item.hands && item.hands.zh;
    if (zh === "单手") return "is-hands-one";
    if (zh === "双手") return "is-hands-two";
    return "";
  }

  function handsLabelOf(item) {
    const pair = localizedPair(item && item.hands);
    if (!pair) return "";
    return state.language === "en" ? pair.en : pair.zh;
  }

  function equipmentClassTags(item) {
    // 单手/双手标签：只取当前语言，避免中英对照模式下标签翻倍。
    const handsPair = localizedPair(item?.hands);
    const hands = handsPair ? (state.language === "en" ? handsPair.en : handsPair.zh) : "";
    const withHands = (tags) => {
      const out = [...new Set((tags || []).filter(Boolean))];
      if (hands && !out.includes(hands)) out.push(hands);
      return out;
    };
    const native = nativeWeaponTags(item);
    if (native.length) return withHands(native);
    const ship = shipDisplayLabel(item);
    if (ship) return withHands([ship]);
    // 护甲不再只显示笼统的“护甲 / 重型护甲”，统一落到蓝图里的四种甲型。
    const armor = nativeArmorTag(item);
    if (armor) return withHands([armor]);
    // 商人摘要行可能把披风/制服误写成“护甲”，优先采用蓝图详情里的真实槽位。
    const slot = slotType(item);
    const detailSlot = localized(detailsRecord(item)?.equipmentType);
    if (slot === "护甲" && detailSlot && detailSlot !== "护甲") return withHands([detailSlot]);
    return withHands([]);
  }

  function equipmentHeaderTags(item) {
    const tags = equipmentClassTags(item);
    if (tags.length) return tags;
    const slot = slotType(item);
    return slot ? [slot] : [];
  }

  function openEquipment(item, node, options = {}) {
    if (!dom || !dom.equipmentModal || !item) return;
    item = enrichItem(item);
    state.equipmentItem = item;
    const existing = equipmentWindows.find((windowEntry) => itemKey(windowEntry.item) === itemKey(item));
    const entry = existing || buildEquipmentWindow(item);
    entry.item = item;
    entry.locate = options && options.locate ? options.locate : null;
    const els = entry.els;
    const nameText = itemName(item);
    els.name.textContent = nameText;
    window.KoronusText?.mark(els.name, itemTextKey(item), nameText);
    updateFavoriteButton(els.favorite, `item:${itemKey(item)}`);
    els.annotate.textContent = entry.locate ? t("locate") : t("annotate");
    els.annotate.hidden = false;
    els.tags.replaceChildren();
    const handsLabel = handsLabelOf(item);
    const handsClass = handsTagClass(item);
    equipmentHeaderTags(item).forEach((label, index) => {
      // A literal space between chips keeps copied text readable
      // ("近战武器 链锯 长剑"); flex layout ignores the whitespace itself.
      if (index) els.tags.append(document.createTextNode(" "));
      const chipClass = label === handsLabel && handsClass
        ? `location-tag location-tag--slot ${handsClass}`
        : "location-tag location-tag--slot";
      els.tags.append(makeElement("span", chipClass, label));
    });
    if (node && node.hidden === true) els.tags.append(makeElement("span", "location-tag hidden", t("hiddenTag")));

    // The old long subtitle ("武器 · 链锯武器 · 链锯 / 近战 · 1") is gone; the
    // header tags above carry the native weapon classification instead.
    const rangeStat = statByName(item, ["Range", "射程", "范围", "最大射程"]);
    els.subtitle.replaceChildren();
    els.subtitle.hidden = true;

    // Big icon: prefer the item's own native sprite; fall back to the ranged /
    // melee type sprite only when the item has no extracted icon.
    const typeIcon = rangeStat && /melee|近战/i.test(displayValue(rangeStat.value)) ? "melee" : "ranged";
    if (item.kind === "trait") {
      // 特性没有武器图标，也没有稀有度底框，只留标题与说明。
      els.portrait.replaceChildren();
      els.portrait.style.backgroundImage = "";
      els.portrait.classList.remove("native-frame", "is-melee");
      els.portrait.classList.add("is-trait");
    } else {
      els.portrait.classList.remove("is-trait");
      els.portrait.replaceChildren(itemIconImg(item, typeIcon, "equipment-portrait-icon"));
      els.portrait.classList.toggle("is-melee", typeIcon === "melee");
      // Native rarity slot frame (extracted from the game UI atlas) as portrait backing.
      const frameName = frameForRarity(rarityOf(item));
      els.portrait.classList.add("native-frame");
      els.portrait.style.backgroundImage = `url(assets/icons/ui/${frameName}.png)`;
      if (item.dlcTier) els.portrait.append(makeElement("span", "equipment-dlc-badge", item.dlcTier));
    }

    const statValue = (names) => {
      const stat = statByName(item, names);
      return stat ? displayValue(stat.value) : "";
    };

    // Hero numbers: Damage and Penetration.
    const damage = damageValue(item);
    const penetration = statValue(["Penetration", "护甲穿透", "穿透"]);
    els.primary.replaceChildren();
    if (damage || penetration) {
      if (damage) {
        const card = makeElement("div", "equipment-primary-stat");
        card.append(iconImg("StatsDamage", "equipment-primary-icon"));
        const body = makeElement("div", "equipment-primary-body");
        body.append(makeElement("span", "equipment-primary-label", t("damage")));
        body.append(makeElement("strong", "equipment-primary-value", damage));
        card.append(body);
        els.primary.append(card);
      }
      if (penetration) {
        const card = makeElement("div", "equipment-primary-stat");
        card.append(iconImg("StatsPenetration", "equipment-primary-icon"));
        const body = makeElement("div", "equipment-primary-body");
        body.append(makeElement("span", "equipment-primary-label", t("penetration")));
        body.append(makeElement("strong", "equipment-primary-value", `${penetration}%`));
        card.append(body);
        els.primary.append(card);
      }
    }

    // Icon + value row: Rate of Fire / Max distance / Max ammo.
    const metrics = [
      { icon: "StatsRate_ofFire", label: t("rateOfFire"), value: statValue(["Rate of Fire", "射速"]) },
      { icon: "StatsRate_ofFire", label: t("recoil"), value: statValue(["Recoil", "后坐力"]) },
      { icon: "StatsDistance", label: t("range"), value: statValue(["Max distance", "最大距离", "射程", "最大射程"]) },
      { icon: "StatsAmmo", label: t("maxAmmo"), value: statValue(["Max ammo", "最大弹药"]) },
    ];
    els.metrics.replaceChildren();
    metrics.forEach(({ icon, label, value }) => {
      if (!value || value === "0" || value === "-1") return;
      const cell = makeElement("div", "equipment-metric");
      cell.append(iconImg(icon, "equipment-metric-icon"));
      const body = makeElement("div", "equipment-metric-body");
      body.append(makeElement("span", "equipment-metric-label", label));
      body.append(makeElement("strong", "equipment-metric-value", value));
      cell.append(body);
      els.metrics.append(cell);
    });

    // Attack modes parsed from the game's Attack stat text.
    const attackModes = attackModesOf(item);
    els.attacks.replaceChildren();
    if (attackModes.length) {
      const section = makeElement("section", "equipment-attack-section");
      section.append(makeElement("h3", "", t("attackModes")));
      attackModes.forEach((mode) => {
        const row = makeElement("div", "equipment-attack");
        row.append(attackIconAnchor(mode));
        const badge = attackBadgeImg(mode);
        if (badge) row.append(badge);
        const body = makeElement("div", "equipment-attack-body");
        body.append(attackLabelNode(mode));
        if (mode.ap) {
          // Native text may already carry its own unit ("1 AP" / "1 行动点数");
          // only append the UI unit word for a bare number.
          const apText = /^\d+$/.test(mode.ap) ? `${mode.ap} ${t("ap")}` : mode.ap;
          body.append(makeElement("small", "", apText));
        }
        row.append(body);
        // Range icon + label on each attack row (native ranged/melee value).
        if (mode.range) {
          const rangeCell = makeElement("span", "equipment-attack-range");
          rangeCell.title = `${t("range")}: ${mode.range}`;
          rangeCell.append(iconImg("Range-icon", "equipment-attack-range-icon"));
          rangeCell.append(makeElement("small", "", mode.range));
          row.append(rangeCell);
        }
        section.append(row);
      });
      els.attacks.append(section);
    }

    els.body.replaceChildren();
    // The raw two-column native stat table was removed: the icon-based hero
    // stats above already present the same data in a readable form.
    const description = gameText(item.description);
    const implants = implantSections(item);
    if (implants) {
      implants.forEach((section) => {
        els.body.append(implantSectionNode(
          section, "equipment-section implant-effect", "equipment-description"));
      });
    } else if (description) {
      const section = makeElement("section", "equipment-section");
      section.append(makeElement("h3", "", t("description")));
      const descPara = makeElement("p", "equipment-description");
      appendRichText(descPara, item.description);
      section.append(descPara);
      els.body.append(section);
    }
    appendEmbeddedAbilities(els.body, item, "equipment-section", "equipment-description");
    const requirements = Array.isArray(item.requirements) ? item.requirements.filter((value) => displayValue(localized(value))) : [];
    if (requirements.length) {
      const section = makeElement("section", "equipment-section");
      section.append(makeElement("h3", "", t("requirements")));
      requirements.forEach((value) => section.append(makeElement("p", "equipment-description", localized(value))));
      els.body.append(section);
    }
    // 特性卡：数值效果与获取途径单独成段，装备卡本来没有这两块。
    if (item.kind === "trait") {
      const effects = Array.isArray(item.traitEffects) ? item.traitEffects : [];
      if (effects.length) {
        const section = makeElement("section", "equipment-section equipment-trait-effects");
        section.append(makeElement("h3", "", t("traitEffects")));
        effects.forEach((effect) => {
          const stat = localized(effect.stat);
          const value = Number(effect.value);
          if (!stat || !Number.isFinite(value)) return;
          const row = makeElement("div", "equipment-trait-effect");
          row.append(makeElement("span", "equipment-trait-stat", stat));
          row.append(makeElement("strong", "equipment-trait-value", value > 0 ? `+${value}` : String(value)));
          section.append(row);
        });
        els.body.append(section);
      }
      const source = localized(item.traitSource);
      if (source) {
        const section = makeElement("section", "equipment-section equipment-trait-source");
        section.append(makeElement("h3", "", t("traitSource")));
        section.append(makeElement("p", "equipment-description", source));
        els.body.append(section);
      }
    }
    appendSecondaryStats(els.body, item);
    if (!description && !implants && !requirements.length && !damage && !penetration && !secondaryStats(item).length) {
      els.body.append(makeElement("p", "location-empty", t("noStats")));
    }

    // Native acquisition-origin panel from equipment-origins.js.
    // 特性不是掉落物，来源写在特性卡自己的“获取途径”里。
    if (els.origins) {
      if (item.kind === "trait") {
        els.origins.replaceChildren();
      } else {
        window.KoronusEquipmentOrigins?.setLanguage?.(state.language);
        window.KoronusEquipmentOrigins?.render?.(els.origins, item);
      }
    }
  }

  function findItem(itemId, node) {
    const wanted = String(itemId);
    // Enemy drops and door loot live outside node.items; use the same combined
    // item set as sidebar search so a search hit can open its equipment card.
    const matchIn = (candidate) => nodeSearchItems(candidate).find((item) => itemKey(item) === wanted);
    if (node) {
      const match = matchIn(node);
      if (match) return match;
    }
    const entry = state.current && state.current.entry;
    for (const candidate of mapNodesOf(entry)) {
      const match = matchIn(candidate);
      if (match) return match;
    }
    for (const map of dataset()?.maps || []) {
      for (const candidate of mapNodesOf(map)) {
        const match = matchIn(candidate);
        if (match) return match;
      }
    }
    return null;
  }

  function openEquipmentById(itemId, node, options) {
    // Callers (e.g. the merchant modal) may pass a full item object that is not
    // part of the map tree; open it directly instead of failing findItem().
    const item = (itemId && typeof itemId === "object") ? itemId : findItem(itemId, node);
    if (!item) return false;
    openEquipment(item, node, options);
    return true;
  }

  function closeEquipment() {
    state.equipmentItem = null;
    [...equipmentWindows].forEach(closeEquipmentWindow);
    hideItemTooltip();
  }

  // Right-click closes the deepest floating layer first.  The map canvas
  // handler and the page-level handler both call this, so a right-click inside
  // an equipment card can never fall through to "go back one map".
  function closeTopOverlay() {
    if (!state.open) return false;
    // Close exactly one layer per right-click, topmost first. Keeping the node
    // detail open when an equipment card above it closes is intentional: the
    // next right-click closes the detail, and only then does a third go back.
    const annotation = document.getElementById("koronusAnnotationPopover");
    if (annotation && !annotation.hidden) {
      annotation.hidden = true;
      return true;
    }
    if (equipmentWindows.length) {
      closeEquipment();
      return true;
    }
    if (dom && dom.contextMenu && !dom.contextMenu.hidden) {
      closeMapContextMenu();
      return true;
    }
    if (dom && dom.mapChoice && !dom.mapChoice.hidden) {
      closeMapChoices();
      return true;
    }
    if (dom && dom.doorPopover && !dom.doorPopover.hidden) {
      closeDoorPopover();
      return true;
    }
    if (state.selected) {
      closeDetail();
      return true;
    }
    return false;
  }

  // ---- native-style hover tooltip -------------------------------------
  let tooltipEl = null;

  function ensureTooltip() {
    if (tooltipEl) return tooltipEl;
    tooltipEl = document.createElement("div");
    tooltipEl.className = "item-tooltip";
    tooltipEl.hidden = true;
    document.body.append(tooltipEl);
    return tooltipEl;
  }

  function tooltipStatValue(item, names) {
    const stat = statByName(item, names);
    return stat ? displayValue(stat.value) : "";
  }

  // 伤害类型来自蓝图缓存 BlueprintItemWeapon.m_DamageType.Type，图鉴与地图
  // 共用 assets/data/item-damage-types.js 的同一份索引。激光等原生已把类型
  // 写进伤害值（如“6–9 能量”）的，不重复追加。
  const DAMAGE_TYPES = window.KORONUS_ITEM_DAMAGE_TYPES || {};
  const DAMAGE_TYPE_NAMES = {
    Rending: { zh: "撕裂", en: "Rending" },
    Energy: { zh: "能量", en: "Energy" },
    Impact: { zh: "冲击", en: "Impact" },
    Piercing: { zh: "穿刺", en: "Piercing" },
    Fire: { zh: "火焰", en: "Fire" },
    Toxic: { zh: "毒素", en: "Toxic" },
    Warp: { zh: "亚空间", en: "Warp" },
    Shock: { zh: "电击", en: "Shock" },
    Direct: { zh: "直击", en: "Direct" },
    Power: { zh: "高能", en: "Power" },
    Neural: { zh: "精神", en: "Mental" },
    Surge: { zh: "涌流", en: "Surge" },
  };

  function damageValue(item) {
    const raw = tooltipStatValue(item, ["Damage", "伤害"]);
    if (!raw) return "";
    const type = DAMAGE_TYPES[String(item?.uuid || item?.id || "").toLowerCase()];
    if (!type || type === "None") return raw;
    const known = Object.values(DAMAGE_TYPE_NAMES).some((name) =>
      (name.zh && raw.includes(name.zh)) || (name.en && raw.includes(name.en)));
    if (known || raw.includes(type)) return raw;
    const names = DAMAGE_TYPE_NAMES[type];
    const label = names ? (state.language === "en" ? names.en : names.zh) : type;
    return `${raw} ${label}`;
  }

  function renderTooltipCard(container, rawItem) {
    const item = enrichItem(rawItem);
    container.replaceChildren();

    // 特性悬浮框：没有武器数值，只有名称、效果行与描述，和装备卡的排版对齐。
    if (item.kind === "trait") {
      container.classList.add("is-trait");
      const header = makeElement("div", "item-tooltip-header item-tooltip-header--trait");
      const head = makeElement("div", "item-tooltip-head");
      head.append(makeElement("strong", "item-tooltip-name", itemName(item), itemTextKey(item), itemName(item)));
      head.append(makeElement("span", "item-tooltip-sub", t("traitTag")));
      header.append(head);
      container.append(header);
      const effects = Array.isArray(item.traitEffects) ? item.traitEffects : [];
      if (effects.length) {
        const list = makeElement("div", "item-tooltip-trait-effects");
        effects.forEach((effect) => {
          const stat = localized(effect.stat);
          const value = Number(effect.value);
          if (!stat || !Number.isFinite(value)) return;
          const row = makeElement("div", "item-tooltip-trait-effect");
          row.append(makeElement("span", "", stat));
          row.append(makeElement("strong", "", value > 0 ? `+${value}` : String(value)));
          list.append(row);
        });
        container.append(list);
      }
      const traitDescription = gameText(item.description);
      if (traitDescription) {
        const para = makeElement("p", "item-tooltip-description");
        appendRichText(para, item.description);
        container.append(para);
      }
      return;
    }
    container.classList.remove("is-trait");

    const rangeStat = statByName(item, ["Range", "射程", "范围", "最大射程"]);
    const typeIcon = rangeStat && /melee|近战/i.test(displayValue(rangeStat.value)) ? "melee" : "ranged";

    const header = makeElement("div", "item-tooltip-header");
    const portrait = makeElement("div", "item-tooltip-portrait");
    portrait.append(itemIconImg(item, typeIcon, "item-tooltip-portrait-icon"));
    if (item.dlcTier) portrait.append(makeElement("span", "item-tooltip-dlc-badge", item.dlcTier));
    const head = makeElement("div", "item-tooltip-head");
    head.append(makeElement("strong", "item-tooltip-name", itemName(item), itemTextKey(item), itemName(item)));
    header.append(portrait, head);
    container.append(header);

    // 类型 / 武器分类全部走标签，原来那行 "激光 / 步枪 · 武器" 文本已移除（不再列货类）。
    const weaponTags = equipmentClassTags(item);
    const metaTags = [slotType(item)].filter(Boolean);
    const chipTags = [...new Set([...metaTags, ...weaponTags])]
      .map((label) => (label || "").replace(/\s*\/\s*/g, " ").trim())
      .filter(Boolean);
    if (chipTags.length) {
      const tagRow = makeElement("div", "item-tooltip-tags");
      const handsLabel = handsLabelOf(item);
      const handsClass = handsTagClass(item);
      chipTags.forEach((label) => {
        const chipClass = label === handsLabel && handsClass
          ? `item-tooltip-tag ${handsClass}`
          : "item-tooltip-tag";
        tagRow.append(makeElement("span", chipClass, label));
      });
      container.append(tagRow);
    }

    const damage = damageValue(item);
    const penetration = tooltipStatValue(item, ["Penetration", "护甲穿透", "穿透"]);
    if (damage || penetration) {
      const hero = makeElement("div", "item-tooltip-hero");
      if (damage) {
        const cell = makeElement("div", "item-tooltip-hero-stat");
        cell.append(makeElement("strong", "", damage));
        cell.append(makeElement("span", "", t("damage")));
        hero.append(cell);
      }
      if (penetration) {
        const cell = makeElement("div", "item-tooltip-hero-stat");
        cell.append(makeElement("strong", "", `${penetration}%`));
        cell.append(makeElement("span", "", t("penetration")));
        hero.append(cell);
      }
      container.append(hero);
    }

    const metrics = [
      { icon: "StatsRate_ofFire", label: t("rateOfFire"), value: tooltipStatValue(item, ["Rate of Fire", "射速"]) },
      { icon: "StatsRate_ofFire", label: t("recoil"), value: tooltipStatValue(item, ["Recoil", "后坐力"]) },
      { icon: "StatsDistance", label: t("range"), value: tooltipStatValue(item, ["Max distance", "最大距离", "射程", "最大射程"]) },
      { icon: "StatsAmmo", label: t("maxAmmo"), value: tooltipStatValue(item, ["Max ammo", "最大弹药"]) },
    ];
    const metricRow = makeElement("div", "item-tooltip-metrics");
    metrics.forEach(({ icon, label, value }) => {
      if (!value || value === "0" || value === "-1") return;
      const cell = makeElement("div", "item-tooltip-metric");
      cell.append(iconImg(icon, "item-tooltip-metric-icon"));
      const body = makeElement("div", "item-tooltip-metric-body");
      body.append(makeElement("span", "", label));
      body.append(makeElement("strong", "", value));
      cell.append(body);
      metricRow.append(cell);
    });
    if (metricRow.children.length) container.append(metricRow);

    const modes = attackModesOf(item);
    if (modes.length) {
      const section = makeElement("section", "item-tooltip-attacks");
      section.append(makeElement("h3", "", t("attackModes")));
      modes.forEach((mode) => {
        const row = makeElement("div", "equipment-attack");
        row.append(attackIconAnchor(mode));
        const badge = attackBadgeImg(mode);
        if (badge) row.append(badge);
        const body = makeElement("div", "equipment-attack-body");
        body.append(attackLabelNode(mode));
        if (mode.ap) {
          const apText = /^\d+$/.test(mode.ap) ? `${mode.ap} ${t("ap")}` : mode.ap;
          body.append(makeElement("small", "", apText));
        }
        row.append(body);
        if (mode.range) {
          const rangeCell = makeElement("span", "equipment-attack-range");
          rangeCell.append(iconImg("Range-icon", "equipment-attack-range-icon"));
          rangeCell.append(makeElement("small", "", mode.range));
          row.append(rangeCell);
        }
        section.append(row);
      });
      container.append(section);
    }

    const description = gameText(item.description);
    const implants = implantSections(item);
    if (implants) {
      implants.forEach((section) => {
        container.append(implantSectionNode(
          section, "item-tooltip-attacks item-tooltip-implant", "item-tooltip-desc"));
      });
    } else if (description) {
      const descPara = makeElement("p", "item-tooltip-desc");
      appendRichText(descPara, item.description);
      container.append(descPara);
    }
    appendEmbeddedAbilities(container, item, "item-tooltip-attacks item-tooltip-implant", "item-tooltip-desc");

    const requirements = Array.isArray(item.requirements) ? item.requirements.filter((value) => displayValue(localized(value))) : [];
    requirements.forEach((value) => container.append(makeElement("p", "item-tooltip-req", localized(value))));

    appendSecondaryStats(container, item, "item-tooltip-secondary");
    if (!description && !implants && !requirements.length && !damage && !penetration && !secondaryStats(item).length) {
      container.append(makeElement("p", "location-empty", t("noStats")));
    }
  }

  function positionTooltip(tooltip, anchorRect) {
    const gap = 12;
    const width = tooltip.offsetWidth || 360;
    const height = tooltip.offsetHeight || 240;
    const viewW = window.innerWidth;
    const viewH = window.innerHeight;
    let left = anchorRect.right + gap;
    if (left + width > viewW - 8) left = anchorRect.left - gap - width;
    if (left < 8) left = Math.max(8, viewW - width - 8);
    let top = anchorRect.top;
    if (top + height > viewH - 8) top = viewH - height - 8;
    if (top < 8) top = 8;
    tooltip.style.left = `${Math.round(left)}px`;
    tooltip.style.top = `${Math.round(top)}px`;
  }

  function showItemTooltip(rawItem, anchor, event) {
    if (!rawItem) return;
    const tooltip = ensureTooltip();
    renderTooltipCard(tooltip, rawItem);
    tooltip.hidden = false;
    let rect = anchor && anchor.getBoundingClientRect ? anchor.getBoundingClientRect() : null;
    if (!rect && event) {
      rect = { left: event.clientX, right: event.clientX + 1, top: event.clientY, bottom: event.clientY + 1, width: 1, height: 1 };
    }
    if (rect) positionTooltip(tooltip, rect);
  }

  function hideItemTooltip() {
    if (tooltipEl) tooltipEl.hidden = true;
  }

  function positionMapChoices(anchor) {
    if (!dom || !dom.mapChoice) return;
    const viewportWidth = document.documentElement.clientWidth || window.innerWidth;
    const viewportHeight = document.documentElement.clientHeight || window.innerHeight;
    const rect = dom.mapChoice.getBoundingClientRect();
    const anchorX = Number.isFinite(anchor && anchor.clientX) ? anchor.clientX : viewportWidth / 2;
    const anchorY = Number.isFinite(anchor && anchor.clientY) ? anchor.clientY : viewportHeight / 2;
    let x = anchorX + 18;
    let y = anchorY + 12;
    if (x + rect.width > viewportWidth - 12) x = anchorX - rect.width - 18;
    if (y + rect.height > viewportHeight - 12) y = anchorY - rect.height - 12;
    x = clamp(x, 12, Math.max(12, viewportWidth - rect.width - 12));
    y = clamp(y, 12, Math.max(12, viewportHeight - rect.height - 12));
    dom.mapChoice.style.left = `${x}px`;
    dom.mapChoice.style.top = `${y}px`;
  }

  function openSublocation(link) {
    const sublocationId = link.sublocationId || (link.sublocation && link.sublocation.id);
    // The sublocation overview is no longer an interaction layer: jump straight
    // into the first available interior map. Other versions stay reachable as
    // version tiles on the parent card.
    const sub = link.sublocation || (link.nodeId && state.selected && Array.isArray(state.selected.sublocations)
      ? state.selected.sublocations.find((s) => s && s.id === sublocationId)
      : null);
    const mapIds = sublocationMapIds(sub);
    if (mapIds.length) {
      open({ kind: "map", id: mapIds[0] });
      return;
    }
    open({
      kind: "sublocation",
      id: sublocationKey(link.parentKind, link.parentId, sublocationId),
      nodeId: link.nodeId || undefined,
    });
  }

  // 落脚港在第二章/第四章是两套地图状态。双击落脚港时先选章节，再列该章节
  // 实际可进入的地点；第四章只保留中庭、总督府、殉道之魂三个地点。
  const FOOTFALL_CHAPTER_MAP_IDS = {
    "2": [
      "footfall-atrium",
      "footfall-palace",
      "footfall-canteena",
      "footfall-slums",
      "remaining-ec2075042d10",
      "footfall-docks",
      "landing-e649c77a4bed",
      "landing-3a45e0eb02f7",
      // 葬礼线室内两张图只走左侧列表，不进星球降落菜单（landings 里没有它们，
      // 所以点落脚港仍然只有 港口/中庭/阴影区/殉道之魂 四项）。
      "footfall-warehouse",
      "footfall-sewers",
    ],
    "4": ["footfall-atrium-ch4", "footfall-palace-ch4", "footfall-canteena-ch4", "footfall-sewers-ch4"],
  };

  // DLC1 used to be a folder under the voidship. It is now a standalone story
  // entry; these ids are purged from old voidship layouts so they cannot
  // reappear there after a browser refresh.
  const DLC1_MAP_IDS = new Set([
    "remaining-3d8aee1b045b",
    "remaining-e9789547bbb6",
    "remaining-5e03df0807a0",
    "remaining-6813309ce507",
    "remaining-6813309ce507-ch4",
    "remaining-9dbf6fd16421",
    "remaining-9dbf6fd16421-ch4",
    "remaining-7da920df82ca",
    "voidship-reliquary",
    "voidship-crypt",
    "remaining-2c9715f73f2e",
  ]);

  function footfallChapterForMap(map) {
    if (!map || (map.systemId !== "furibundus" && map.parentSystemId !== "furibundus")) return null;
    const chapter = map.chapter === undefined || map.chapter === null ? "" : String(map.chapter);
    if (chapter === "4" || /(?:^|-)ch4(?:$|-)/.test(String(map.id))) return "4";
    if (chapter === "2") return "2";
    return state.footfallChapter || "2";
  }

  function footfallChapterItems(chapter) {
    const ids = FOOTFALL_CHAPTER_MAP_IDS[String(chapter)] || [];
    return ids
      .map((mapId) => findMap(mapId))
      .filter(Boolean)
      .map((map) => ({ map, parentKind: "system", parentId: "furibundus" }));
  }

  function isFootfallEntryNode(node) {
    return Boolean(node && state.current && state.current.kind === "system"
      && state.current.id === "furibundus" && node.id === "footfall");
  }

  function footfallChapterLinks(node, chapter) {
    const wanted = String(chapter);
    const seen = new Set();
    return (Array.isArray(node && node.landings) ? node.landings : []).filter((link) => {
      if (!link || !link.mapId || !findMap(link.mapId) || seen.has(String(link.mapId))) return false;
      const linkChapter = link.chapter === undefined || link.chapter === null ? "" : String(link.chapter);
      if (wanted === "4") {
        if (linkChapter !== "4") return false;
      } else if (linkChapter === "4") {
        return false;
      }
      seen.add(String(link.mapId));
      return true;
    });
  }

  function openFootfallChapterChooser(node, anchor, options = {}) {
    if (!dom || !dom.mapChoice) return;
    const systemMode = options.systemMode === true;
    dom.mapChoiceTitle.textContent = t("chooseChapter");
    if (dom.mapChoiceEyebrow) {
      dom.mapChoiceEyebrow.textContent = options.eyebrow || localized(node && node.name) || "落脚港";
    }
    if (dom.mapChoiceClose) dom.mapChoiceClose.textContent = t("cancel");
    dom.mapChoiceList.replaceChildren();
    [
      { id: "2", label: t("chapterTwo") },
      { id: "4", label: t("chapterFour") },
    ].forEach((chapter) => {
      const button = makeElement("button", "map-choice-button", chapter.label, "", chapter.label);      button.type = "button";
      button.addEventListener("click", () => {
        state.footfallChapter = String(chapter.id);
        if (options.beforeSystem) {
          // Choose the chapter before the system view opens, so the map and
          // sidebar never briefly render the default chapter.
          closeMapChoices();
          open({
            ...(options.systemDetail || {}),
            kind: "system",
            id: "furibundus",
            skipChapterChooser: true,
          });
          return;
        }
        if (systemMode) {
          closeMapChoices();
          renderNavigationList();
          requestDraw();
          return;
        }
        const links = footfallChapterLinks(node, chapter.id);
        if (!links.length) return;
        openMapChoices(links, anchor, { titleKey: "chooseMap", eyebrowKey: "" });
        renderNavigationList();
      });
      dom.mapChoiceList.append(button);
    });
    dom.mapChoice.hidden = false;
    positionMapChoices(anchor);
    dom.mapChoiceClose.focus();
  }

  function openMapChoices(links, anchor, options = {}) {
    // 没有可选地图时静默返回，不再弹提示。
    if (!links.length) return;
    // A single target goes straight in. Several targets must be offered as a
    // list: a node can legitimately have 2-7 landing maps (Zarkov has 4,
    // Dargonus 7), and silently opening the first one makes the rest
    // unreachable from the UI.
    if (links.length === 1) {
      const only = links[0];
      if (only.systemId) {
        open({ kind: "system", id: only.systemId });
        return;
      }
      if (only.sublocationId) {
        const sub = only.sublocation
          || (state.selected && Array.isArray(state.selected.sublocations)
            ? state.selected.sublocations.find((s) => s && s.id === only.sublocationId)
            : null);
        const mapIds = sublocationMapIds(sub);
        if (mapIds.length) {
          open({ kind: "map", id: mapIds[0] });
          return;
        }
        openSublocation(only);
        return;
      }
      open({ kind: "map", id: only.mapId });
      return;
    }
    if (!dom || !dom.mapChoice) return;
    dom.mapChoiceTitle.textContent = t(options.titleKey || "chooseMap");
    if (dom.mapChoiceEyebrow) dom.mapChoiceEyebrow.textContent = options.eyebrowKey === "" ? "" : t(options.eyebrowKey || "chooseDestination");
    if (dom.mapChoiceClose) dom.mapChoiceClose.textContent = t("cancel");
    dom.mapChoiceList.replaceChildren();
    // Several maps can share one localized name (Dargonus has 4 different
    // 冯·瓦兰修斯的宫殿 maps). Their native bounds name is what tells them
    // apart, so append it whenever a name repeats inside this list.
    const mapLinks = links.filter((link) => !link.sublocationId && !link.systemId);
    const nameCount = new Map();
    mapLinks.forEach((link) => {
      const map = findMap(link.mapId);
      const base = variantName(map);
      nameCount.set(base, (nameCount.get(base) || 0) + 1);
    });
    links.forEach((link) => {
      let label;
      let key;
      if (link.systemId) {
        label = localized(link.name) || localizedPair(link.name)?.zh || link.systemId;
        key = "";
      } else if (link.sublocationId) {
        label = localized(link.name) || entityName(link.sublocation, "unknownName");
        key = `node:${link.sublocationId}:name`;
      } else {
        const map = findMap(link.mapId);
        const shipLabel = SHIP_EXIT_LABELS[link.mapId];
        if (shipLabel) {
          label = localized(shipLabel);
          key = "";
        } else {
          label = localized(link.name) || variantName(map);
          // One map, one name: editing it here renames the same map everywhere.
          key = map ? `map:${map.id}:name` : "";
          if (nameCount.get(label) > 1) {
            const bounds = String(((map && map.extraction) || {}).boundsName || "");
            const area = String(((map && map.extraction) || {}).areaBlueprint || "").slice(0, 8);
            const detail = mapAreaLabel(bounds) || area;
            if (detail) { label = `${label} — ${detail}`; key = ""; }
          }
        }
      }
      const button = makeElement("button", "map-choice-button", label, key, label);
      button.type = "button";
      button.addEventListener("click", () => {
        closeMapChoices();
        if (link.systemId) open({ kind: "system", id: link.systemId });
        else if (link.sublocationId) openSublocation(link);
        else open({ kind: "map", id: link.mapId });
      });
      dom.mapChoiceList.append(button);
    });
    dom.mapChoice.hidden = false;
    positionMapChoices(anchor);
    dom.mapChoiceClose.focus();
  }

  // Turn a native bounds name into a short human label, e.g.
  // "RogueTraderPalaceSiege_Bounds" -> "Palace Siege". The game has no localized
  // name for these state variants, so the native identifier is the only honest
  // distinguisher between maps that share one display name.
  function mapAreaLabel(bounds) {
    return String(bounds || "")
      .replace(/_Bounds$|Bounds$/, "")
      .replace(/^Rogue[r]?Trader/, "")
      .replace(/^VigilCastle$/i, "Castle")
      // split camelCase so "PalaceSiege" reads as "Palace Siege"
      .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
      .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
      .replace(/_/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function closeMapChoices() {
    if (dom && dom.mapChoice) dom.mapChoice.hidden = true;
  }

  function renderCheck(body, node) {
    if (!hasDc(node)) return;
    const section = makeElement("div", "location-check");
    section.append(makeElement("h3", "detail-section-title", t("checkTitle")));
    const checkName = localized(node.check.name) || localized(node.check.skill) || (node.hidden === true ? t("detected") : "");
    if (checkName) section.append(makeElement("p", "location-check-name", checkName));
    section.append(makeElement("p", "location-check-dc", format("dc", { value: node.check.dc })));
    body.append(section);
  }

  function renderLandingAction(body, node) {
    if (node.action === "sector") {
      const wrapper = makeElement("div", "location-detail-actions");
      const button = makeElement("button", "location-action location-landing", t("backSector"));
      button.type = "button";
      button.addEventListener("click", close);
      wrapper.append(button);
      body.append(wrapper);
      return;
    }
    const links = nodeChoices(node);
    // 没有可降落地点的星球不显示任何入口或占位提示，直接留空。
    if (!links.length) return;
    const wrapper = makeElement("div", "location-detail-actions");
    const button = makeElement("button", "location-action location-landing", t("enterMap"));
    button.type = "button";
    button.addEventListener("click", (event) => {
      if (isFootfallEntryNode(node)) openFootfallChapterChooser(node, event);
      else openMapChoices(links, event);
    });
    wrapper.append(button);
    body.append(wrapper);
  }

  function directionalStat(values) {
    if (!values || typeof values !== "object") return "";
    const keys = ["spaceBattleFore", "spaceBattlePort", "spaceBattleStarboard", "spaceBattleAft"];
    const fields = ["fore", "port", "starboard", "aft"];
    const numbers = fields.map((field) => values[field]).filter((value) => typeof value === "number" && Number.isFinite(value));
    if (!numbers.length) return "";
    if (numbers.length === fields.length && numbers.every((value) => value === numbers[0])) return String(numbers[0]);
    return fields.map((field, index) => {
      const value = values[field];
      return `${t(keys[index])} ${typeof value === "number" && Number.isFinite(value) ? value : "—"}`;
    }).join(" · ");
  }

  function appendBattleStat(line, label, value) {
    if (value === null || value === undefined || value === "") return;
    const item = makeElement("span", "space-battle-stat");
    item.append(makeElement("b", "", `${label} `), document.createTextNode(String(value)));
    line.append(item);
  }

  function renderSpaceBattleUnit(body, enemy) {
    const unit = makeElement("div", "space-battle-unit");
    const head = makeElement("div", "space-battle-unit-head");
    head.append(makeElement("span", "space-battle-unit-name", localized(enemy.name) || t("unknownName")));
    head.append(makeElement("span", "space-battle-count", `×${enemy.count}`));
    if (enemy.role === "structure") {
      head.append(makeElement("span", "space-battle-role", t("spaceBattleStructure")));
    }
    if (Number(enemy.reinforcementCount) > 0) {
      head.append(makeElement("span", "space-battle-role", `${t("spaceBattleInitial")} ${enemy.initialCount} · ${t("spaceBattleReinforcement")} ${enemy.reinforcementCount}`));
    }
    unit.append(head);

    const line = makeElement("div", "space-battle-stats");
    appendBattleStat(line, t("spaceBattleHull"), enemy.hull);
    appendBattleStat(line, t("spaceBattleShield"), directionalStat(enemy.shields));
    appendBattleStat(line, t("spaceBattleArmour"), directionalStat(enemy.armour));
    appendBattleStat(line, t("spaceBattleSpeed"), enemy.speed);
    appendBattleStat(line, t("spaceBattleEvasion"), enemy.evasion);
    appendBattleStat(line, t("spaceBattleInitiative"), enemy.initiative);
    appendBattleStat(line, t("spaceBattleRating"), enemy.militaryRating);
    if (line.childNodes.length) unit.append(line);

    const weapons = Array.isArray(enemy.weapons) ? enemy.weapons : [];
    if (weapons.length) {
      const weaponBox = makeElement("div", "space-battle-weapons");
      for (const weapon of weapons) {
        const row = makeElement("div", "space-battle-weapon");
        row.append(makeElement("span", "space-battle-weapon-name",
          `${localized(weapon.name) || t("spaceBattleNoWeapons")} ×${weapon.count || 1}`));
        const facts = [];
        if (Number.isFinite(Number(weapon.damageMin))) {
          const max = Number.isFinite(Number(weapon.damageMax)) ? Number(weapon.damageMax) : Number(weapon.damageMin);
          const damage = max === Number(weapon.damageMin) ? String(weapon.damageMin) : `${weapon.damageMin}–${max}`;
          facts.push(`${t("spaceBattleDamage")} ${damage}${Number(weapon.damageInstances) > 1 ? `×${weapon.damageInstances}` : ""}`);
        }
        if (Number.isFinite(Number(weapon.range))) facts.push(`${t("spaceBattleRange")} ${weapon.range}`);
        if (facts.length) row.append(makeElement("span", "space-battle-weapon-facts", facts.join(" · ")));
        weaponBox.append(row);
      }
      unit.append(weaponBox);
    }
    body.append(unit);
  }

  // 海战弹框里，敌方配置上方先给一行打捞清单：这些船爆了掉什么货。
  function renderSpaceBattleLoot(wrapper, entry) {
    const seen = new Set();
    const rows = [];
    for (const enemy of entry.enemies || []) {
      for (const item of enemy.loot || []) {
        const key = String(item.uuid || item.name?.zh || "");
        if (!key || seen.has(key)) continue;
        seen.add(key);
        rows.push(item);
      }
    }
    if (!rows.length) return;
    const box = makeElement("div", "space-battle-loot");
    const head = makeElement("div", "space-battle-loot-head");
    head.append(makeElement("span", "space-battle-loot-title", t("spaceBattleLoot")));
    head.append(makeElement("span", "space-battle-loot-hint", t("spaceBattleLootHint")));
    box.append(head);
    for (const item of rows) {
      const chip = makeElement("span", "space-battle-loot-item");
      const quantity = Number(item.quantity) || 1;
      chip.append(makeElement("span", "space-battle-loot-name",
        `${localized(item.name) || t("unknownName")}${quantity > 1 ? ` ×${quantity}` : ""}`));
      const cargo = window.KoronusMap && window.KoronusMap.cargoTypeLabel
        ? window.KoronusMap.cargoTypeLabel(item)
        : (item.cargoType
          ? (item.cargoType[state.language] || item.cargoType.zh || item.cargoType.en || "")
          : "");
      if (cargo) chip.append(makeElement("i", "space-battle-loot-cargo", cargo));
      box.append(chip);
    }
    wrapper.append(box);
  }

  function renderSpaceBattleEntry(body, entry, index, total) {
    const wrapper = document.createElement(total > 1 ? "details" : "div");
    wrapper.className = "space-battle-entry";
    if (total > 1) {
      if (index === 0) wrapper.open = true;
      const summary = document.createElement("summary");
      summary.textContent = `${format("spaceBattleConfig", { index: index + 1 })} · ${(entry.enemies || []).slice(0, 3).map((enemy) => `${localized(enemy.name)}×${enemy.count}`).join("、")}`;
      wrapper.append(summary);
    }
    if (entry.error) {
      wrapper.append(makeElement("p", "location-empty", entry.error));
    } else if (!(entry.enemies || []).length) {
      wrapper.append(makeElement("p", "location-empty", t("spaceBattleNoEnemies")));
    } else {
      renderSpaceBattleLoot(wrapper, entry);
      for (const enemy of entry.enemies) renderSpaceBattleUnit(wrapper, enemy);
    }
    body.append(wrapper);
  }

  function renderSpaceBattle(body, battle, node) {
    body.append(makeElement("h3", "detail-section-title", t("spaceBattleTitle")));
    const facts = [battle.entryType === "direct" ? t("spaceBattleDirect") : t("spaceBattleStory")];
    if (battle.randomPool) facts.push(format("spaceBattleRandom", { count: battle.entries.length }));
    body.append(makeElement("p", "location-check-name space-battle-meta", facts.join(" · ")));
    const link = spaceBattleLink(battle);
    if (link) {
      const card = makeElement("div", "space-battle-next");
      card.style.cssText = "margin:10px 0 12px;padding:10px 12px;border:1px solid rgba(255,146,132,.45);border-radius:8px;background:rgba(55,18,20,.55);";
      const title = makeElement("div", "", `${localized(link.label) || (state.language === "zh" ? "下次出现" : "Next appearance")}${localized(link.chapter) ? ` · ${localized(link.chapter)}` : ""}`);
      title.style.cssText = "font-weight:700;color:#ffd0c8;margin-bottom:4px;";
      const note = makeElement("p", "location-empty", localized(link.note) || "");
      note.style.cssText = "margin:0 0 8px;line-height:1.55;";
      const button = makeElement("button", "location-action location-landing",
        state.language === "zh" ? `跳转到 ${localized(link.nextSystemName) || "下一站"} →` : `Jump to ${localized(link.nextSystemName) || "Next stop"} →`);
      button.type = "button";
      button.addEventListener("click", () => {
        window.KoronusLocation.open({
          kind: "system",
          id: link.nextSystemId,
          nodeId: link.nextNodeId || undefined,
          language: state.language
        });
      });
      card.append(title, note, button);
      body.append(card);

      const worlds = Array.isArray(link.burningWorlds) ? link.burningWorlds : [];
      if (worlds.length) {
        const worldCard = makeElement("div", "space-battle-worlds");
        worldCard.style.cssText = "margin:0 0 12px;padding:10px 12px;border:1px solid rgba(210,170,98,.42);border-radius:8px;background:rgba(38,30,17,.5);";
        const worldTitle = makeElement("div", "",
          state.language === "zh" ? `燃烧世界情报 · ${worlds.length} 处` : `Burning-world intel · ${worlds.length} sites`);
        worldTitle.style.cssText = "font-weight:700;color:#e8c27a;margin-bottom:4px;";
        const worldHint = makeElement("p", "location-empty",
          state.language === "zh"
            ? "每处扫描/交互后可得 1 份情报，可卖给猩红追击者号。"
            : "Each site yields one intel report for the Crimson Chaser.");
        worldHint.style.cssText = "margin:0 0 6px;line-height:1.5;font-size:12px;";
        worldCard.append(worldTitle, worldHint);
        worlds.forEach((world, index) => {
          const row = makeElement("div", "space-battle-world-row");
          row.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:10px;padding:6px 0;border-top:1px solid rgba(210,170,98,.18);";
          const name = makeElement("div", "",
            `${index + 1}. ${localized(world.systemName) || world.systemId}`);
          name.style.cssText = "min-width:0;font-size:13px;color:#f2e5c8;line-height:1.35;";
          const planet = makeElement("span", "",
            ` · ${localized(world.planetName) || (state.language === "zh" ? "燃烧世界" : "Burning World")}`);
          planet.style.cssText = "color:#b9ad91;font-size:12px;font-weight:400;";
          name.append(planet);
          const jump = makeElement("button", "location-action location-landing",
            state.language === "zh" ? "跳转 →" : "Jump →");
          jump.type = "button";
          jump.style.cssText = "flex:0 0 auto;padding:3px 8px;font-size:12px;line-height:1.3;";
          jump.addEventListener("click", () => {
            window.KoronusLocation.open({
              kind: "system",
              id: world.systemId,
              nodeId: world.nodeId,
              language: state.language
            });
          });
          row.append(name, jump);
          worldCard.append(row);
        });
        body.append(worldCard);
      }
    }
    // 海战点也可能是带对话的残骸（点开拿货再打），这里把节点自身的货物
    // 一并列出，否则这些货只进了统计却在地图上找不到出处。
    if (cacheItems(node).length) renderItems(body, node);
    battle.entries.forEach((entry, index) => renderSpaceBattleEntry(body, entry, index, battle.entries.length));
    // A battle pin can also be a boardable derelict after the fight; keep its
    // landing entry instead of hiding it behind the enemy readout.
    if (nodeChoices(node).length) renderLandingAction(body, node);
  }

  function banterLocalized(value) {
    if (!value) return "";
    if (typeof value === "string") return value;
    return state.language === "en" ? (value.en || value.zh || "") : (value.zh || value.en || "");
  }

  // 队友气泡闲聊点位详情：按 ① ② ③ 编号列出该触发区的全部闲聊。
  function renderBanter(body, node) {
    const allItems = Array.isArray(node.items) ? node.items : [];
    if (!allItems.length) {
      body.append(makeElement("p", "location-empty", state.language === "zh" ? "这里没有闲聊。" : "No banter here."));
      return;
    }
    const modeOf = (item) => item && item.group === "generic" ? "generic" : "exclusive";
    const hasExclusive = allItems.some((item) => item && modeOf(item) === "exclusive");
    const hasGeneric = allItems.some((item) => item && modeOf(item) === "generic");
    const hasBoth = hasExclusive && hasGeneric;
    let mode = hasExclusive ? "exclusive" : "generic";
    const sep = state.language === "zh" ? "：" : ": ";

    const participantsOf = (item) => {
      const names = [];
      (Array.isArray(item.lines) ? item.lines : []).forEach((line) => {
        const nm = line ? banterLocalized(line.speaker) : "";
        if (nm && !names.includes(nm)) names.push(nm);
      });
      return names;
    };
    const addCard = (target, item, index) => {
      if (!item) return;
      const card = makeElement("div", "location-banter-item");
      const head = makeElement("div", "location-banter-head");
      head.append(makeElement("span", "location-banter-index", String(index + 1)));
      head.append(makeElement("span", "location-banter-pair", banterLocalized(item.title)));
      card.append(head);
      (Array.isArray(item.lines) ? item.lines : []).forEach((line) => {
        if (!line) return;
        const row = makeElement("p", "location-banter-line");
        const speaker = banterLocalized(line.speaker);
        if (speaker) row.append(makeElement("strong", "location-banter-speaker", `${speaker}${sep}`));
        row.append(document.createTextNode(banterLocalized(line.text)));
        card.append(row);
      });
      target.append(card);
    };
    const companionNameIn = (items, companionKey) => {
      for (const item of items) {
        for (const line of ((item && item.lines) || [])) {
          const speaker = line && line.speaker;
          if (banterCompanionKey(speaker) === companionKey) return banterLocalized(speaker);
        }
      }
      return "";
    };

    let toggle = null;
    let exclusiveOption = null;
    let genericOption = null;
    if (hasBoth) {
      toggle = makeElement("button", "location-banter-mode-toggle");
      toggle.type = "button";
      exclusiveOption = makeElement("span", "location-banter-mode-option",
        state.language === "en" ? "Exclusive" : "专属");
      genericOption = makeElement("span", "location-banter-mode-option",
        state.language === "en" ? "Generic" : "通用");
      toggle.append(exclusiveOption,
        makeElement("span", "location-banter-mode-sep", "/"),
        genericOption);
      toggle.title = state.language === "en" ? "Switch exclusive / generic banter" : "切换专属 / 通用闲聊";
      toggle.setAttribute("aria-label", toggle.title);
      body.append(toggle);
    }

    const note = banterLocalized(node.note);
    body.append(makeElement("p", "location-banter-hint",
      note || (state.language === "zh"
        ? "一次性触发；按列表权重、剧情进度和当前在队且清醒的队友筛选候选，每次随机抽其中一条。"
        : "One-time trigger; candidates are filtered by list weight, story progress, and conscious companions currently in the party, then one is picked at random.")));

    const dynamic = makeElement("div", "location-banter-dynamic");
    body.append(dynamic);
    const syncToggle = () => {
      if (!toggle) return;
      toggle.dataset.mode = mode;
      const exclusiveOn = mode === "exclusive";
      exclusiveOption.classList.toggle("is-active", exclusiveOn);
      genericOption.classList.toggle("is-active", !exclusiveOn);
      toggle.setAttribute("aria-pressed", exclusiveOn ? "true" : "false");
    };
    const renderCurrent = () => {
      const items = allItems.filter((item) => item && modeOf(item) === mode);
      dynamic.replaceChildren();
      const counts = new Map();
      items.forEach((item) => {
        if (!item) return;
        participantsOf(item).forEach((nm) => counts.set(nm, (counts.get(nm) || 0) + 1));
      });
      const names = [...counts.keys()].sort((a, b) => a.localeCompare(b, "zh"));
      let active = "";
      if (state.banterCompanion) {
        const selectedName = companionNameIn(items, state.banterCompanion);
        if (selectedName && names.includes(selectedName)) active = selectedName;
      }
      const list = makeElement("div", "location-banter-list");
      const chips = [];
      const renderFiltered = () => {
        chips.forEach(({ button, name }) => {
          const on = name === active;
          button.classList.toggle("is-active", on);
          button.setAttribute("aria-pressed", on ? "true" : "false");
        });
        list.replaceChildren();
        let shown = 0;
        items.forEach((item, index) => {
          if (!item) return;
          if (active && !participantsOf(item).includes(active)) return;
          shown += 1;
          addCard(list, item, index);
        });
        if (dom && dom.detailCount) {
          dom.detailCount.textContent = state.language === "zh"
            ? (active ? `${shown} / ${items.length} 条` : `${items.length} 条`)
            : (active ? `${shown} / ${items.length} lines` : `${items.length} lines`);
        }
      };
      if (items.length > 20 || state.banterCompanion) {
        const bar = makeElement("div", "location-banter-filters");
        const addChip = (label, name) => {
          const button = makeElement("button", "location-banter-filter", label);
          button.type = "button";
          button.addEventListener("click", () => { active = name; renderFiltered(); });
          chips.push({ button, name });
          bar.append(button);
        };
        addChip(state.language === "zh" ? `全部 ${items.length}` : `All ${items.length}`, "");
        names.forEach((nm) => addChip(`${nm} ${counts.get(nm) || 0}`, nm));
        dynamic.append(bar);
      }
      dynamic.append(list);
      renderFiltered();
    };
    if (toggle) {
      toggle.addEventListener("click", () => {
        mode = mode === "exclusive" ? "generic" : "exclusive";
        syncToggle();
        renderCurrent();
      });
    }
    syncToggle();
    renderCurrent();
  }

  function renderDetail() {
    if (!dom || !dom.panel || !state.selected || !state.current || !state.current.entry) return;
    const node = state.selected;
    const isSystem = state.current.kind === "system";
    const isPoint = !isSystem && node.type === "point";
    const isNpc = !isSystem && node.type === "npc";
    const isBanter = !isSystem && node.type === "banter";
    const isEntrance = !isSystem && node.type === "entrance";
    const isStart = !isSystem && node.type === "start";
    const isShipExit = !isSystem && node.type === "ship-exit";
    const isEnemy = !isSystem && node.type === "enemy";
    const isDoor = !isSystem && node.type === "door";
    const isSkillPoint = !isSystem && (node.type === "trap" || node.type === "skilldoor" || node.type === "mechanism");
    const isCache = !isSystem && (node.type === "cache" || node.type === "loot");
    const skillPoint = node.skillCheck || null;
    const spaceBattle = spaceBattleFor(node);
    const isSpaceBattle = Boolean(spaceBattle);
    if (dom.detailEyebrow) {
      dom.detailEyebrow.hidden = isCache || isBanter;
      dom.detailEyebrow.textContent = isBanter
        ? ""
        : isSkillPoint
        ? (state.language === "zh" ? "技能检定" : "SKILL CHECK")
        : t(
        isSpaceBattle ? "spaceBattleRecord"
          : isSystem
          ? (node.type === "event" ? "lootRecord" : node.type === "anomaly" ? "anomalyRecord" : node.type === "station" ? "stationRecord" : "planetRecord")
          : isNpc ? "npcRecord" : isStart ? "entranceRecord" : isEnemy ? "enemyRecord" : isDoor ? "entranceRecord"
            : isShipExit ? "entranceRecord" : isEntrance ? "entranceRecord" : isPoint ? "pointRecord" : "cacheRecord");
    }
    if (dom.detailName) {
      const label = isSystem && state.current.id === "dlc4" ? dlc4PlaceName(node) : entityName(node, "unknownName");
      dom.detailName.textContent = label;
      window.KoronusText?.mark(dom.detailName, entityTextKey(node), entityName(node, "unknownName"));
    }
    if (dom.detailCount) {
      const count = isBanter && Array.isArray(node.items) ? node.items.length : 0;
      dom.detailCount.hidden = !isBanter;
      dom.detailCount.textContent = isBanter
        ? (state.language === "zh" ? `${count} 条` : `${count} lines`)
        : "";
    }
    updateFavoriteButton(dom.favorite, nodeRecordKey(node));
    if (dom.annotate) {
      dom.annotate.hidden = isCache || isBanter;
      dom.annotate.textContent = t("annotate");
    }
    if (dom.detailTags) {
      dom.detailTags.hidden = isCache || isSkillPoint || isBanter;
      dom.detailTags.replaceChildren();
      if (!dom.detailTags.hidden) {
        // Space POIs are not planets: label them by what they actually are.
        const spaceKind = isSystem ? String(node.type || "") : "";
        const tagKey = isSpaceBattle ? "spaceBattleTag"
          : spaceKind === "event" ? "lootTag"
          : spaceKind === "anomaly" ? "anomalyTag"
          : spaceKind === "station" ? "stationTag"
          : isSystem ? "planetTag" : isNpc ? (node.boss === true ? "bossTag" : "npcTag")
          : isEnemy ? "enemyTag" : isShipExit ? "shipExitTag" : isDoor ? "doorTag"
          : isEntrance ? "entranceTag" : isPoint ? "pointTag" : "cacheTag";
        // 普通 NPC 的类型标签是冗余信息；首领仍保留「首领」标签。
        if (!(isNpc && tagKey === "npcTag")) {
          dom.detailTags.append(makeElement("span", isSpaceBattle ? "location-tag space-battle" : "location-tag",
            t(tagKey)));
        }
        if (isStart) dom.detailTags.append(makeElement("span", "location-tag", state.language === "zh" ? "起点" : "START"));
        if (node.hidden === true) dom.detailTags.append(makeElement("span", "location-tag hidden", t("hiddenTag")));
        if (nodeChoices(node).length) {
          dom.detailTags.append(makeElement("span", "location-tag landable", t("landableTag")));
        }
        if (isInvestigateNode(node)) {
          dom.detailTags.append(makeElement("span", "location-tag investigate", t("investigateTag")));
        }
        if (!dom.detailTags.childElementCount) dom.detailTags.hidden = true;
      }
    }
    if (dom.detailBody) {
      dom.detailBody.replaceChildren();
      // 星系弹框里的正文按中文排版自动首行缩进（两字），地图内的点位详情保持原样。
      dom.detailBody.classList.toggle("auto-indent", isSystem);
      if (isSpaceBattle) {
        renderSpaceBattle(dom.detailBody, spaceBattle, node);
        renderStoryTreeAction(dom.detailBody, node);
      } else if (isBanter) {
        renderBanter(dom.detailBody, node);
      } else if (isShipExit) {
        const links = shipExitLinks(node);
        dom.detailBody.append(makeElement("p", "location-empty", links.length ? t("leavePointHint") : ""));
        const wrapper = makeElement("div", "location-detail-actions");
        const button = makeElement("button", "location-action location-landing", t("leavePoint"));
        button.type = "button";
        button.addEventListener("click", (event) => openShipExit(node, event));
        wrapper.append(button);
        dom.detailBody.append(wrapper);
      } else if (isStart) {
        if (node.note && (node.note.zh || node.note.en)) {
          const note = state.language === "en" ? (node.note.en || node.note.zh) : (node.note.zh || node.note.en);
          dom.detailBody.append(makeElement("p", "location-empty", note));
        }
      } else if (isEntrance) {
        // An area exit always travels straight to the linked map.
        const wrapper = makeElement("div", "location-detail-actions");
        const target = findMap(node.targetMapId);
        const areaName = target ? (localized(target.entryLabel) || localized(target.name) || entityName(target, "unknownName")) : "";
        if (node.note && (node.note.zh || node.note.en)) {
          dom.detailBody.append(makeElement("p", "location-empty", node.note.zh || node.note.en));
        }
        const sameMap = node.targetMapId === (state.current && state.current.id);
        const linked = sameMap && node.linkedNodeId
          ? mapNodesOf(state.current.entry).find((item) => item.id === node.linkedNodeId) : null;
        const button = makeElement("button", "location-action location-landing",
          linked ? `定位到「${entityName(linked, "unknownName")}」`
            : areaName ? format("jumpToArea", { area: areaName }) : t("enterMap"));
        button.type = "button";
        button.addEventListener("click", () => {
          if (linked) jumpToLinkedEntrance(node);
          else open({ kind: "map", id: node.targetMapId });
        });
        wrapper.append(button);
        dom.detailBody.append(wrapper);
      } else if (isNpc) {
        const note = makeElement("p", "location-empty", entityName(node, "unknownName"));
        dom.detailBody.append(note);
        // 任务触发 NPC 也要显示同一条任务手记，和储藏点共用四步链与跳转。
        renderQuestChain(dom.detailBody, node);
        // NPC 也可以是一个调查点：方舟舞女这类“拿书换装备”的支线，
        // 侧边栏要同时给出调查步骤和赠予结果，不能只留赠予卡片。
        if (isInvestigateNode(node)) {
          renderInvestigationStory(dom.detailBody, node);
          renderInvestigationRewards(dom.detailBody, node);
        }
        renderNpcGifts(dom.detailBody, node);
        renderNpcNote(dom.detailBody, node);
      } else if (isEnemy) {
        // Enemy record: full source-derived stat block, native facts and the
        // equipment actually carried. The difficulty slider re-evaluates the
        // same record without reloading the map.
        const enemyNote = localized(node.note);
        if (enemyNote) {
          dom.detailBody.append(makeElement("p", "location-empty", enemyNote));
        }
        const facts = difficultyFacts(node.difficulty);
        if (node.spawnOnSceneInit) facts.push(t("enemyOnMapLoad"));
        if (facts.length) dom.detailBody.append(makeElement("p", "location-check-name", facts.join(" · ")));
        const profile = enemyProfileOf(node);
        if (profile) {
          renderEnemyProfile(dom.detailBody, profile);
        } else {
          if (node.maxHP !== null && node.maxHP !== undefined && Number.isFinite(Number(node.maxHP))) {
            dom.detailBody.append(makeElement("p", "enemy-hp-breakdown", `${node.maxHP} HP`));
          }
          dom.detailBody.append(makeElement("p", "location-empty", t("enemyProfileMissing")));
        }
        const drops = enemyDropsInDisplayOrder(node);
        if (drops.length) {
          addSection(dom.detailBody, "enemyDropsTitle", drops.map((item) => {
            const equipment = isEquipment(item);
            const consumable = isConsumable(item);
            const row = makeElement("button", `location-item location-item-button${equipment ? " equipment" : ""}${consumable ? " consumable" : ""}`);
            row.type = "button";
            const slot = slotType(item);
            if (slot) row.append(makeElement("span", "location-tag location-tag--slot", slot));
            row.append(makeElement("span", "location-item-name", itemName(item), itemTextKey(item), itemName(item)));
            row.addEventListener("click", () => openEquipment(item, node));
            return row;
          }));
        } else {
          dom.detailBody.append(makeElement("p", "location-empty", t("enemyNoDrops")));
        }
      } else if (isSkillPoint) {
        if (skillPoint) {
          dom.detailBody.append(makeElement("p", "location-check-name", skillPointCheckText(skillPoint)));
          const raw = String(skillPoint.rawName || "").trim();
          if (raw) dom.detailBody.append(makeElement("p", "location-empty", `场景对象：${raw}`));
        }
      } else if (isDoor) {
        const lootCount = (node.loot || []).reduce((sum, row) => sum + ((row && row.items) || []).length, 0);
        const directMapId = doorDirectMapId(node);
        const wrapper = makeElement("div", "location-detail-actions");
        const button = makeElement("button", "location-action location-landing",
          directMapId ? t("enterMap")
            : format("openDoorContents", { loot: lootCount, enemies: (node.enemies || []).length }));
        button.type = "button";
        button.addEventListener("click", () => {
          if (directMapId) {
            dom.doorPopover.hidden = true;
            open({ kind: "map", id: directMapId });
            return;
          }
          openDoorPopover(node, button.getBoundingClientRect());
        });
        wrapper.append(button);
        dom.detailBody.append(wrapper);
      } else if (isSystem || isPoint) {
        const isSpacePoi = isSystem && (node.type === "event" || node.type === "anomaly" || node.type === "planet");
        const hasOrbitLoot = isSpacePoi && Array.isArray(node.items) && node.items.length > 0;
        // Space loot caches / anomalies are opened in orbit: they carry real
        // loot but never a landing map, so list their items instead of a
        // misleading "no map extracted" dead end. Some anomalies DO have a
        // native landing map (drifting voidship, distress signal), so the
        // landing action must still render when a map is actually reachable.
        if (hasOrbitLoot) renderItems(dom.detailBody, node);
        // 异常现象和星球的详情框只留“调查笔记 + 调查剧情 + 调查点选择/奖励”。
        // 星系列表里不再汇总这些内容，奖励必须跟着点位本身走。
        const storyOnly = node.type === "anomaly" || node.type === "planet";
        if (!storyOnly) renderEvents(dom.detailBody, node);
        renderNodeNote(dom.detailBody, node);
        renderInvestigationStory(dom.detailBody, node);
        if (isInvestigateNode(node)) renderInvestigationRewards(dom.detailBody, node);
        renderResources(dom.detailBody, node);
        renderDlc4Story(dom.detailBody, node);
        renderStoryTreeAction(dom.detailBody, node);
        if (!isSpacePoi || nodeChoices(node).length) renderLandingAction(dom.detailBody, node);
      } else {
        renderWikiStoryNote(dom.detailBody, node);
        renderQuestChain(dom.detailBody, node);
        renderGuide(dom.detailBody, node);
        if (!node.guide) renderCacheNote(dom.detailBody, node);
        if (node.bookPuzzle === true) renderBookPuzzleHint(dom.detailBody, node);
        renderItems(dom.detailBody, node);
        if (node.potionPuzzle === true) {
          const potionNote = potionPuzzleNoteNode(node);
          if (potionNote) dom.detailBody.append(potionNote);
        }
        renderCheck(dom.detailBody, node);
      }
      dom.detailBody.scrollTop = 0;
    }
    dom.panel.hidden = false;
    dom.panel.classList.toggle("is-banter", isBanter);
    // The panel was hidden while the note HTML was mounted, so scrollHeight was
    // zero and the box stayed at its 3-line minimum. Re-measure once visible.
    requestAnimationFrame(() => {
      const note = dom.detailBody && dom.detailBody.querySelector(".cache-note-box");
      if (note) window.KoronusNotes?.grow?.(note, 84);
    });
    dom.panel.setAttribute("aria-label", t("ariaPanel"));
    // Inside a map the chart's own system panel floats above the same corner,
    // so the node detail takes the spot and the system panel steps aside.
    document.body.classList.add("location-detail-open");
  }

  function closeDetail() {
    state.selected = null;
    if (dom && dom.panel) dom.panel.hidden = true;
    document.body.classList.remove("location-detail-open");
    renderNavigationList();
    requestDraw();
  }

  // 同图成对出入口：把视图跳到对面的门，并选中它。
  function jumpToLinkedEntrance(node) {
    const entry = state.current && state.current.entry;
    if (!entry || !node || !node.linkedNodeId) return false;
    const target = mapNodesOf(entry).find((item) => item.id === node.linkedNodeId);
    if (!target) return false;
    const targetScale = clamp(Math.max(state.scale, state.fitScale * 1.8), state.minScale, state.maxScale);
    const unit = state.coordinateScale * targetScale;
    // 居中到"看得见的区域"而不是整块画布：右侧浮着详情面板时，落点不该被它压住。
    const box = state.fitBox || fitInsets();
    state.scale = targetScale;
    state.offsetX = (box.left + box.right) / 2 - target.px * unit;
    state.offsetY = (box.top + box.bottom) / 2 - target.py * unit;
    state.hasInteracted = true;
    constrainView();
    updateControls();
    selectNode(target);
    requestDraw();
    return true;
  }

  function easeCamera(t) {
    const value = Math.max(0, Math.min(1, Number(t) || 0));
    return value < 0.5 ? 4 * value * value * value : 1 - Math.pow(-2 * value + 2, 3) / 2;
  }

  function cancelCameraAnimation() {
    if (!state.cameraAnimation) return;
    window.cancelAnimationFrame(state.cameraAnimation);
    state.cameraAnimation = 0;
  }

  // 目标点居中后的偏移要落在与 constrainView 相同的可视范围内，避免缓动
  // 结束时再突然吸附一下。
  function clampedCameraOffset(x, y, scale, box) {
    const viewWidth = Math.max(1, box.right - box.left);
    const viewHeight = Math.max(1, box.bottom - box.top);
    const contentWidth = state.content.width * scale;
    const contentHeight = state.content.height * scale;
    const centeredX = box.left + (viewWidth - contentWidth) / 2 - state.content.x * scale;
    const centeredY = box.top + (viewHeight - contentHeight) / 2 - state.content.y * scale;
    const slackX = Math.max(60, viewWidth * 0.45) + Math.max(0, contentWidth - viewWidth) / 2;
    const slackY = Math.max(60, viewHeight * 0.45) + Math.max(0, contentHeight - viewHeight) / 2;
    return {
      x: clamp(x, centeredX - slackX, centeredX + slackX),
      y: clamp(y, centeredY - slackY, centeredY + slackY),
    };
  }

  function animateCameraTo(target, duration = 520) {
    cancelCameraAnimation();
    const from = { scale: state.scale, x: state.offsetX, y: state.offsetY };
    const to = { scale: target.scale, x: target.x, y: target.y };
    const reduceMotion = window.matchMedia
      && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion || duration <= 0) {
      state.scale = to.scale;
      state.offsetX = to.x;
      state.offsetY = to.y;
      constrainView();
      updateControls();
      renderHeader();
      requestDraw();
      return;
    }
    const startedAt = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - startedAt) / duration);
      const eased = easeCamera(t);
      state.scale = from.scale + (to.scale - from.scale) * eased;
      state.offsetX = from.x + (to.x - from.x) * eased;
      state.offsetY = from.y + (to.y - from.y) * eased;
      updateControls();
      requestDraw();
      if (t < 1) {
        state.cameraAnimation = window.requestAnimationFrame(tick);
      } else {
        state.cameraAnimation = 0;
        constrainView();
        updateControls();
        renderHeader();
        requestDraw();
      }
    };
    state.cameraAnimation = window.requestAnimationFrame(tick);
  }

  // 点剧情箭头：把视图平滑移到箭头终点并选中它，等同"跳转到目标地点"。
  function focusStoryNode(node) {
    const entry = state.current && state.current.entry;
    if (!entry || !node) return false;
    if (dom.hoverNote) dom.hoverNote.hidden = true;
    selectNode(node);
    const targetScale = clamp(Math.max(state.scale, state.fitScale * 1.6), state.minScale, state.maxScale);
    const unit = state.coordinateScale * targetScale;
    const box = fitInsets();
    const centerX = (box.left + box.right) / 2;
    const centerY = (box.top + box.bottom) / 2;
    const clamped = clampedCameraOffset(
      centerX - node.px * unit,
      centerY - node.py * unit,
      targetScale,
      box,
    );
    state.hasInteracted = true;
    animateCameraTo({ scale: targetScale, x: clamped.x, y: clamped.y }, 520);
    return true;
  }

  // 任务手记的「前往」：同图平滑居中，跨图则打开目标地图并选中对应储藏点。
  function focusQuestStep(step) {
    if (!step || !step.mapId || !step.nodeId) return false;
    const entry = state.current && state.current.entry;
    if (state.current && state.current.kind === "map" && state.current.id === step.mapId && entry) {
      const node = mapNodesOf(entry).find((item) => String(item.id) === String(step.nodeId));
      if (node) return focusStoryNode(node);
    }
    return open({ kind: "map", id: step.mapId, nodeId: step.nodeId });
  }

  function selectNode(node) {
    state.selected = node;
    renderDetail();
    renderCacheList();
    renderNavigationList();
    // 选中的是敌人时难度滑条要跟着出来，选回别的东西就该收回去。
    syncEnemyDifficultyControl();
    requestDraw();
  }

  function parentSystem() {
    const entry = state.current && state.current.entry;
    if (!entry || state.current.kind !== "map") return null;
    const systemId = entry.parentSystemId ?? entry.systemId;
    if (systemId === undefined || systemId === null || systemId === "") return null;
    return findEntry("system", systemId);
  }

  // 可降落地点上方不再写泛化的“可降落地点”，改为“星系-星球”。
  // 地图只在自己的系统节点 landings 里登记，按 mapId/id 反查父星球。
  function mapParentPlanet(entry, system) {
    if (!entry || !system) return null;
    for (const node of nodesOf(system)) {
      const landings = Array.isArray(node.landings) ? node.landings : [];
      if (landings.some((landing) => landing && (
        String(landing.mapId || "") === String(entry.id || "") ||
        String(landing.id || "") === String(entry.id || "")
      ))) return node;
    }
    return null;
  }

  function mapOriginLabel(entry) {
    if (!entry) return "";
    if (entry.parentLocationId) {
      const parentName = storyParentName(entry);
      if (parentName) return parentName;
    }
    if (entry.storyId) {
      const story = findStory(entry.storyId);
      if (story) return entityName(story, "unknownName");
    }
    const systemId = entry.parentSystemId ?? entry.systemId;
    if (systemId === undefined || systemId === null || systemId === "") return "";
    const system = findEntry("system", systemId);
    if (!system) return "";
    const systemName = entityName(system, "unknownName");
    const planet = mapParentPlanet(entry, system);
    const planetName = planet ? entityName(planet, "unknownName") : "";
    if (planetName && systemName && planetName !== systemName) return `${systemName}-${planetName}`;
    return planetName || systemName;
  }

  function mapVariantLabel(map, index, total) {
    if (total < 2) return "";
    const parts = [];
    const label = map && map.entryLabel ? localized(map.entryLabel) : "";
    const bounds = String(((map && map.extraction) || {}).boundsName || "");
    // Native bounds names carry the state suffix; surface it only when it adds
    // information the area label does not already show. Fall back to the full
    // native label so every version tile is distinguishable from its siblings.
    let suffix = bounds.replace(/^.*?_/, "").replace(/_Bounds$|Bounds$/, "").replace(/_/g, " ").trim();
    if (!suffix) suffix = mapAreaLabel(bounds);
    if (!suffix) suffix = String(((map && map.extraction) || {}).areaBlueprint || "").slice(0, 8);
    if (suffix && suffix !== label) parts.push(suffix);
    parts.push(`${t("mapVersion")} ${index + 1}`);
    return ` · ${parts.join(" · ")}`;
  }

  // A sublocation may itself nest further sublocations (织血罗网圣殿 lives inside
  // 货运区域). Flatten the container tree once so lookup and rendering never
  // assume a single level.
  function sublocationContainers(entry) {
    const out = [[null, entry]];
    const walk = (container) => {
      for (const child of Array.isArray(container.sublocations) ? container.sublocations : []) {
        if (!child || typeof child !== "object") continue;
        out.push([child.id, child]);
        walk(child);
      }
    };
    walk(entry);
    for (const node of nodesOf(entry)) {
      out.push([node.id, node]);
      walk(node);
    }
    return out;
  }

  function findSublocationDeep(entry, sublocationId) {
    if (!entry) return null;
    for (const [, container] of sublocationContainers(entry)) {
      const hit = (Array.isArray(container.sublocations) ? container.sublocations : [])
        .find((item) => item && String(item.id) === String(sublocationId));
      if (hit) return hit;
    }
    return null;
  }

  function appendMapTiles(card, sublocation, name) {
    const mapIds = sublocationMapIds(sublocation);
    // 没有地图的地点不渲染任何占位提示。
    if (!mapIds.length) return false;
    const grid = makeElement("span", "location-nav-grid");
    mapIds.forEach((mapId, mapIndex) => {
      const map = findMap(mapId);
      const tile = makeElement("button", "location-nav-tile");
      tile.type = "button";
      const thumb = makeElement("img", "location-nav-thumb");
      thumb.src = map.image || "";
      thumb.alt = "";
      thumb.loading = "lazy";
      thumb.decoding = "async";
      tile.append(thumb);
      const customMapName = window.KoronusText?.label(`map:${map.id}:name`, state.language, "") || "";
      const baseName = localized(name);
      const chapterLabel = map && map.entryLabel && localized(map.entryLabel) !== baseName
        ? localized(map.entryLabel)
        : "";
      if (customMapName) {
        tile.append(makeElement("span", "location-nav-caption", customMapName, `map:${map.id}:name`, customMapName));
      } else if (mapIds.length > 1) {
        const caption = chapterLabel || (t("mapVersion") + " " + (mapIndex + 1));
        tile.append(makeElement("span", "location-nav-caption", caption, `map:${map.id}:name`, caption));
      }
      const hint = mapVariantLabel(map, mapIndex, mapIds.length);
      const baseTitle = customMapName || chapterLabel || baseName;
      tile.title = hint ? baseTitle + hint : baseTitle;
      if (!tile.title) tile.title = variantName(map);
      tile.addEventListener("click", (event) => {
        event.stopPropagation();
        open({ kind: "map", id: mapId });
      });
      grid.append(tile);
    });
    card.append(grid);
    return true;
  }

  function buildNestedCard(sublocation, index) {
    const card = makeElement("div", "location-nav-subcard");
    const heading = makeElement("span", "location-cache-heading");
    heading.append(makeElement("span", "location-cache-number", String(index + 1).padStart(2, "0")));
    const name = entityName(sublocation, "unknownName");
    heading.append(makeElement("span", "", name, `node:${sublocation.id}:name`, name));
    card.append(heading);
    appendMapTiles(card, sublocation, name);
    return card;
  }

  // Every map that belongs to one system/story: sublocation containers first,
  // then maps attached directly to the system (some areas have no outer
  // sublocation record). Used by the sidebar both inside the system and inside
  // any one of its maps, so every map stays reachable without going back.
  function storyOfMap(map) {
    if (!map) return null;
    const stories = dataset()?.storyLocations || [];
    if (map.storyId) {
      const tagged = findStory(map.storyId);
      if (tagged) return tagged;
    }
    if (map.parentLocationId) {
      const direct = findStory(map.parentLocationId);
      if (direct) return direct;
    }
    for (const story of stories) {
      if (story.mapId === map.id) return story;
      for (const sublocation of story.sublocations || []) {
        if (sublocationTreeMapIds(sublocation).has(String(map.id))) return story;
      }
    }
    return null;
  }

  function systemMapItems(entry, parentKind, parentId) {
    const items = [];
    const seenSub = new Set();
    const seenMap = new Set();
    const addSub = (sublocation, nodeId) => {
      if (!sublocation || typeof sublocation !== "object") return;
      const key = String(sublocation.id
        || `${nodeId || ""}:${sublocation.name?.en || sublocation.name?.zh || ""}`);
      if (seenSub.has(key)) return;
      seenSub.add(key);
      const mapIds = (Array.isArray(sublocation.mapIds) ? sublocation.mapIds : []).filter((mapId) => findMap(mapId));
      mapIds.forEach((mapId) => seenMap.add(String(mapId)));
      for (const mapId of sublocationTreeMapIds(sublocation)) seenMap.add(mapId);
      items.push({ sublocation, mapIds, parentKind, parentId, nodeId });
    };
    const addMap = (map) => {
      if (!map || seenMap.has(String(map.id))) return;
      // 莱卡德星系总览仍作为系统页存在，但不占左侧「可降落地点」卡片。
      if (map.id === "rykad" && parentKind === "story" && parentId === "rykad") return;
      seenMap.add(String(map.id));
      items.push({ map, parentKind, parentId });
    };
    if (entry) {
      if (parentKind === "story") {
        // 父地点自己的主地图（如科摩罗的竞技场）排第一，避免被众多子地点挤到列表末尾而找不到
        if (entry.mapId) addMap(findMap(entry.mapId));
        for (const sublocation of sublocationsOf(entry)) addSub(sublocation);
      } else {
        for (const node of nodesOf(entry)) {
          for (const sublocation of sublocationsOf(node)) addSub(sublocation, node.id);
        }
      }
      const maps = dataset()?.maps || [];
      // 有些入口（亡者行军）在数据里没有 systemId，只能在入口上挂一份地图清单。
      if (Array.isArray(entry.mapIds)) {
        entry.mapIds.forEach((mapId) => addMap(findMap(mapId)));
      }
      for (const map of maps) {
        const belongs = parentKind === "story"
          ? map.parentLocationId === parentId || map.id === entry.mapId
          : map.parentSystemId === parentId || map.systemId === parentId;
        if (belongs) addMap(map);
      }
    }
    return items;
  }

  // ---- navigation folders: long-press drag / context delete -----------------
  // The system/story map list was a flat native grouping: a sublocation with one
  // map used the map name as its "folder" title, so renaming the map renamed the
  // folder.  This layer keeps an explicit folder name/key and stores only the
  // user's ordering.  Native sublocations seed the first layout; after that the
  // layout is local and stable.
  const NAV_LAYOUT_STORAGE_KEY = "koronus.location-nav-layout-v1";
  // Maps that were folded into another entry; drop them from saved layouts too.
  const RETIRED_NAV_MAP_IDS = new Set(["remaining-e9789547bbb6-nemesis", "remaining-eda119f35562"]);
  // 旧的独立「涅墨斯特战」已并入军官甲板 4；旧书签/深链落到合并后的地图，而不是报错。
  const RETIRED_MAP_ALIASES = new Map([["remaining-e9789547bbb6-nemesis", "remaining-e9789547bbb6"], ["remaining-eda119f35562", "footfall-canteena-ch4"]]);
  const NAV_DRAG_THRESHOLD_PX = 5;
  let navRenderedLayout = null;
  let navDragState = null;
  let navMenu = null;
  let navPlaceholder = null;
  let navSuppressClickUntil = 0;

  function navClone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  // 仓库 / 下层区是葬礼线的室内图：不进「点击星球」的降落菜单（那里只留
  // 港口、中庭、阴影区、殉道之魂），但必须能在左侧地图树里直接点到。
  const FOOTFALL_INDOOR_MAPS = ["footfall-warehouse", "footfall-sewers"];
  const FOOTFALL_INDOOR_FOLDER = "group-footfall-indoor";
  function ensureFootfallIndoorNav(store) {
    if (!store || typeof store !== "object" || store.footfallIndoorNav) return store;
    // 这里不看 findMap()：布局读取发生在数据索引建好之前，那时候 findEntry
    // 还查不到东西，会误判成「地图不存在」而把迁移标记写死。直接读原始数据。
    const known = new Set(((window.KORONUS_LOCATION_DATA || {}).maps || []).map((item) => String(item.id || "")));
    const available = FOOTFALL_INDOOR_MAPS.filter((id) => known.has(id));
    if (!available.length) return store;
    let touched = false;
    ["footfall:2", "system:furibundus"].forEach((key) => {
      const parent = store.parents && store.parents[key];
      if (!parent) return;
      const items = parent.items || (parent.items = []);
      const present = new Set();
      let folder = null;
      const scan = (list) => (list || []).forEach((item) => {
        if (!item || typeof item !== "object") return;
        if (item.type === "map") present.add(String(item.mapId || ""));
        else {
          if (String(item.id || "") === FOOTFALL_INDOOR_FOLDER) folder = item;
          (item.maps || []).forEach((id) => present.add(String(id)));
          scan(item.children);
        }
      });
      scan(items);
      (parent.hidden || []).forEach((id) => present.add(String(id)));
      const missing = available.filter((id) => !present.has(id));
      if (!missing.length) return;
      touched = true;
      if (folder) {
        folder.maps = (folder.maps || []).concat(missing);
        return;
      }
      items.push({
        type: "folder",
        id: FOOTFALL_INDOOR_FOLDER,
        nameKey: "node:" + FOOTFALL_INDOOR_FOLDER + ":name",
        name: { zh: "葬礼线室内（第二章）", en: "Funeral Indoors (Chapter 2)" },
        maps: missing,
        children: [],
      });
    });
    if (touched) store.footfallIndoorNav = 1;
    return store;
  }

  function pruneRetiredNavMaps(store) {
    if (!store || typeof store !== "object") return store;
    const pruneIds = (ids) => (Array.isArray(ids) ? ids.filter((id) => !RETIRED_NAV_MAP_IDS.has(String(id))) : ids);
    const pruneItems = (items) => (Array.isArray(items) ? items.filter((item) => {
      if (!item || item.type !== "map") return true;
      return !RETIRED_NAV_MAP_IDS.has(String(item.mapId || ""));
    }).map((item) => {
      if (!item || typeof item !== "object") return item;
      if (Array.isArray(item.maps)) item.maps = pruneIds(item.maps);
      if (Array.isArray(item.children)) item.children = pruneItems(item.children);
      return item;
    }) : items);
    if (store.parents && typeof store.parents === "object") {
      Object.values(store.parents).forEach((parent) => {
        if (!parent || typeof parent !== "object") return;
        parent.items = pruneItems(parent.items);
        parent.maps = pruneIds(parent.maps);
        parent.hidden = pruneIds(parent.hidden);
        parent.deleted = pruneIds(parent.deleted);
      });
    }
    return store;
  }

  // 同一张地图有两个入口（剧情 / 星系）。两边都允许整理，所以只做并集，
  // 绝不互相覆盖：条数多的一侧当主干，另一侧独有的地图、文件夹、隐藏与删除
  // 标记按原顺序补到末尾。以前构建脚本用 story:* 覆盖 system:*，虚空舰的
  // 整理被吞过五六次；这里从根上改成只增不减、从不重排。
  const NAV_ALIAS_GROUPS = [
    ["story:voidship", "system:voidship"],
    ["story:commorragh", "system:commorragh"],
    ["story:rykad", "system:rykad"],
    ["story:dlc4", "system:dlc4"],
  ];

  function navEntryKey(item) {
    if (!item || typeof item !== "object") return "";
    if (item.type === "folder") return "F:" + String(item.id || "");
    return "M:" + String(item.mapId || item.id || "");
  }

  function navEntryCount(parent) {
    if (!parent || typeof parent !== "object") return 0;
    return (parent.items || []).length + (parent.hidden || []).length + (parent.deleted || []).length;
  }

  function dedupeNavItems(items) {
    const seen = new Set();
    const walk = (list) => {
      const out = [];
      (list || []).forEach((item) => {
        if (!item || typeof item !== "object") return;
        if (item.type === "map") {
          const id = String(item.mapId || item.id || "");
          if (!id || seen.has(id)) return;
          seen.add(id);
          out.push(item);
          return;
        }
        if (item.type === "folder") {
          const maps = [];
          (item.maps || []).forEach((id) => {
            const key = String(id || "");
            if (!key || seen.has(key)) return;
            seen.add(key);
            maps.push(id);
          });
          item.maps = maps;
          if (Array.isArray(item.children)) item.children = walk(item.children);
          out.push(item);
          return;
        }
        out.push(item);
      });
      return out;
    };
    return walk(items);
  }

  function mergeNavParent(a, b, dedupe) {
    if (!a || typeof a !== "object") return b && typeof b === "object" ? navClone(b) : { version: 1, items: [] };
    if (!b || typeof b !== "object") return navClone(a);
    const [mainParent, extraParent] = navEntryCount(b) > navEntryCount(a) ? [b, a] : [a, b];
    const out = navClone(mainParent);
    const items = out.items || (out.items = []);
    const index = new Map();
    items.forEach((item) => {
      const key = navEntryKey(item);
      if (key) index.set(key, item);
    });
    (extraParent.items || []).forEach((item) => {
      const key = navEntryKey(item);
      if (!key) return;
      const target = index.get(key);
      if (!target) {
        items.push(navClone(item));
        index.set(key, items[items.length - 1]);
        return;
      }
      if (item.type !== "folder" || target.type !== "folder") return;
      const maps = target.maps || (target.maps = []);
      (item.maps || []).forEach((id) => {
        if (maps.indexOf(id) < 0) maps.push(id);
      });
      if (item.children && item.children.length) {
        target.children = mergeNavParent(
          { version: 1, items: target.children || [] },
          { version: 1, items: item.children },
          dedupe
        ).items;
      }
    });
    ["hidden", "deleted"].forEach((field) => {
      const values = (out[field] || []).slice();
      (extraParent[field] || []).forEach((value) => {
        if (values.indexOf(value) < 0) values.push(value);
      });
      if (values.length) out[field] = values;
    });
    // 虚空舰并集只负责补齐，不允许同一张图在顶层和文件夹里各留一份。
    // 其它星系可能故意把同一张图挂在两个子地点，不能一刀切去重。
    out.items = dedupe ? dedupeNavItems(items) : items;
    return out;
  }

  function syncNavAliasParents(store) {
    if (!store || typeof store !== "object") return store;
    if (!store.parents || typeof store.parents !== "object") store.parents = {};
    NAV_ALIAS_GROUPS.forEach(([keyA, keyB]) => {
      const a = store.parents[keyA];
      const b = store.parents[keyB];
      if (!a && !b) return;
      // 只要有一侧是刚编辑过的（带 updatedAt），就以它为准整体复制过去。
      // 这样删除地图、把地图移出文件夹、改序号都能同步到另一个入口，而不会
      // 被另一侧的旧列表当成“缺失”补回来 —— 这正是虚空舰反复被吞的原因。
      const ta = a && Number(a.updatedAt) || 0;
      const tb = b && Number(b.updatedAt) || 0;
      if (ta || tb) {
        const fresh = ta >= tb ? a : b;
        store.parents[keyA] = navClone(fresh);
        store.parents[keyB] = navClone(fresh);
        return;
      }
      // 两侧都没有编辑时间戳（首次迁移 / 旧存档）：只做并集，只增不减。
      const merged = mergeNavParent(a, b, keyA === "story:voidship");
      store.parents[keyA] = merged;
      store.parents[keyB] = navClone(merged);
    });
    return store;
  }

  // 科摩罗的默认布局曾把深坑 / 崩落区 / 解剖歌剧院塞进「裂隙」文件夹，
  // 同时又在外面各留一个同名文件夹；黑曜王庭还额外挂了一张顶层地图。
  // 这些副本每次版本升级都会被默认布局补回来。这里做一次性清理：
  // 保留「裂隙」里的整理结果，删掉外层重复的分组和顶层裸图。
  const COMMORRAGH_NAV_KEYS = ["story:commorragh", "system:commorragh"];
  const COMMORRAGH_NATIVE_FOLDERS = new Set([
    "sub:pit",
    "sub:anatomical-opera",
    "sub:obsidian-court",
    "sub:mangled-sector",
  ]);
  const COMMORRAGH_OBSIDIAN_MAP_ID = "remaining-f6c618cda63f";

  function repairCommorraghNav(store) {
    if (!store || typeof store !== "object" || !store.parents) return store;
    COMMORRAGH_NAV_KEYS.forEach((key) => {
      const parent = store.parents[key];
      if (!parent || typeof parent !== "object") return;
      if (Number(parent.commorraghRepairVersion) >= 2) return;
      const items = Array.isArray(parent.items) ? parent.items : (parent.items = []);
      const chasm = items.find((item) => item && item.type === "folder" && item.id === "sub:chasm");
      const chasmMaps = new Set((chasm && Array.isArray(chasm.maps) ? chasm.maps : []).map(String));
      const scrub = (list) => (list || []).filter((item) => {
        if (!item || typeof item !== "object") return false;
        if (item.type === "folder") {
          if (item.id === "sub:obsidian-court") return false;
          if (COMMORRAGH_NATIVE_FOLDERS.has(item.id)) {
            const maps = (item.maps || []).map(String);
            // 只有当地图已经整理进「裂隙」时才删外层分组，避免把地图本身弄丢。
            if (!maps.length || maps.every((id) => chasmMaps.has(id))) return false;
          }
          item.maps = (item.maps || []).filter((id) => String(id) !== COMMORRAGH_OBSIDIAN_MAP_ID);
          item.children = scrub(item.children);
          return true;
        }
        if (item.type === "map") {
          const id = String(item.mapId || item.id || "");
          // 顶层只留科摩罗总览图；黑曜王庭和其它裸图都算重复入口。
          return id === "commorragh";
        }
        return true;
      });
      parent.items = scrub(items);
      parent.commorraghRepairVersion = 2;
    });
    return store;
  }

  // 亡者行军（DLC4）从星图入口进的是 system:dlc4，从剧情入口进的是 story:dlc4。
  // 两边以前各自保存，旧备份把 system:dlc4 盖回「虚空猎犬号」四图混装、专题房间文件夹消失的版本。
  // 一次性把两侧统一成整理后的版本；之后由 NAV_ALIAS_GROUPS 保持同步，用户再拖动仍以最新编辑为准。
  const DLC4_NAV_KEYS = ["story:dlc4", "system:dlc4"];
  const DLC4_CANONICAL_ITEMS = [
    { type: "map", mapId: "dlc4-anomaly-zone" },
    { type: "map", mapId: "dlc4-blood-angels-upper-decks" },
    {
      type: "folder",
      id: "group-mxalaqe2-1a9ne",
      nameKey: "nav-folder:system:dlc4:group-mxalaqe2-1a9ne:name",
      name: { zh: "废弃的艾达灵族舰船", en: "Abandoned Aeldari Ship" },
      maps: ["dlc4-grove-of-whispers", "dlc4-grove-of-whispers-sanctum"],
      children: [],
    },
    {
      type: "folder",
      id: "group-mxalb1q1-lv1y1",
      nameKey: "nav-folder:system:dlc4:group-mxalb1q1-lv1y1:name",
      name: { zh: "聆听者的居所（袭击后）", en: "Abode of the Hearkened (After)" },
      maps: ["dlc4-blood-angels-upper-decks-after", "dlc4-blood-angels-teleportarium"],
      children: [],
    },
    {
      type: "folder",
      id: "group-mxal8wm8-wv0qz",
      nameKey: "nav-folder:system:dlc4:group-mxal8wm8-wv0qz:name",
      name: { zh: "虚空猎犬号", en: "Void Hound" },
      maps: ["dlc4-inquisitorial-ship-chambers"],
      children: [],
    },
    { type: "map", mapId: "dlc4-cultist-ruins" },
    { type: "map", mapId: "dlc4-ark-extremis" },
    {
      type: "folder",
      id: "group-mxal7d9k-s1vky",
      nameKey: "nav-folder:system:dlc4:group-mxal7d9k-s1vky:name",
      name: { zh: "阿洁塔-上层甲板", en: "Upper Decks" },
      maps: [
        "dlc4-valancius-voidship-se-argenta",
        "dlc4-valancius-voidship-se-pascal",
        "dlc4-processional-se-cassia",
        "dlc4-valancius-voidship-se-abelard",
        "dlc4-processional-se-ulfar",
      ],
      children: [],
    },
    {
      type: "folder",
      id: "group-mxklq7o0-thiax",
      nameKey: "nav-folder:system:dlc4:group-mxklq7o0-thiax:name",
      name: { zh: "虚空猎犬号厅室（鲜血铸就的牢笼）", en: "Void Hound Halls (A Prison Built on Blood)" },
      maps: ["dlc4-inquisitorial-ship-chambers-secondvisit", "dlc4-inquisitorial-ship-prison"],
      children: [],
    },
  ];
  const DLC4_CANONICAL_HIDDEN = [
    "dlc4-valancius-voidship-throne-vision",
    "dlc4-processional-se-stella",
    "dlc4-valancius-voidship-patent-room",
    "dlc4-processional-stella-last-date",
  ];

  function repairDlc4Nav(store) {
    if (!store || typeof store !== "object") return store;
    if (!store.parents || typeof store.parents !== "object") store.parents = {};
    const needs = DLC4_NAV_KEYS.some((key) => {
      const parent = store.parents[key];
      if (!parent || typeof parent !== "object") return false;
      return Number(parent.dlc4RepairVersion) < 2;
    });
    if (!needs) return store;
    const canonical = {
      version: 1,
      items: navClone(DLC4_CANONICAL_ITEMS),
      hidden: DLC4_CANONICAL_HIDDEN.slice(),
      updatedAt: Math.max(Date.now(), 1797652078887),
      dlc4RepairVersion: 2,
    };
    DLC4_NAV_KEYS.forEach((key) => {
      store.parents[key] = navClone(canonical);
    });
    return store;
  }

  // 找出某个子地点文件夹应该收哪几张图：以原生地点数据里 sublocation.mapIds 为准。
  // 布局里的子地点文件夹 id 形如 `sub:pit`，名字也跟 sublocation 一致。
  function navOwnerFolderOf(mapId) {
    const owners = window.__navOwnerIndex;
    if (!owners) return null;
    return owners.get(String(mapId)) || null;
  }

  function buildNavOwnerIndex() {
    if (window.__navOwnerIndex) return window.__navOwnerIndex;
    const index = new Map();
    const data = window.KORONUS_LOCATION_DATA || {};
    const holders = []
      .concat(data.storyLocations || [])
      .concat(data.systems || []);
    holders.forEach((loc) => {
      (loc && loc.sublocations ? loc.sublocations : []).forEach((sub) => {
        if (!sub || !sub.id) return;
        const name = sub.name && (sub.name.zh || sub.name.en);
        (Array.isArray(sub.mapIds) ? sub.mapIds : []).forEach((mapId) => {
          index.set(String(mapId), { id: `sub:${sub.id}`, name: name || "" });
        });
      });
    });
    window.__navOwnerIndex = index;
    return index;
  }

  // 侧栏同一张地图出现两次：旧会话把布局写回源码时，新分组会把已经归属过的图
  // 再收一遍，文件夹之外也可能多挂一条裸图。科摩罗、亡者行军都栽在同一个坑里
  // （前者重复收进「裂隙」，后者重复建了「虚空猎犬号厅室」分组），所以这里不再
  // 逐个入口打补丁，而是在每次读取/写入时对所有父组做一次幂等去重：
  // 同一张图只保留一处，优先留在它的原生子地点文件夹里，没有归属才留第一次出现；
  // 因此变空的文件夹一并删除。只在有重复时改动，顺序与分组保持原样。
  function dedupeNavEntries(store) {
    if (!store || typeof store !== "object" || !store.parents) return store;
    buildNavOwnerIndex();
    Object.keys(store.parents).forEach((key) => {
      const parent = store.parents[key];
      if (!parent || typeof parent !== "object" || !Array.isArray(parent.items)) return;
      // 第一遍：按深度优先顺序记下每张图出现的每个位置（裸图条目 / 文件夹成员）。
      const spots = new Map();
      let order = 0;
      const scan = (items, folder) => {
        (items || []).forEach((item) => {
          if (!item || typeof item !== "object") return;
          if (item.type === "map") {
            const id = String(item.mapId || item.id || "");
            if (!id) return;
            const rec = {
              order: order++,
              folderId: folder ? folder.id : null,
              folderName: folder && folder.name ? (folder.name.zh || folder.name.en) : null,
            };
            if (!spots.has(id)) spots.set(id, []);
            spots.get(id).push(rec);
            return;
          }
          if (item.type === "folder") {
            (Array.isArray(item.maps) ? item.maps : []).forEach((mapId) => {
              const id = String(mapId || "");
              if (!id) return;
              const rec = {
                order: order++,
                folderId: item.id,
                folderName: item.name ? (item.name.zh || item.name.en) : null,
              };
              if (!spots.has(id)) spots.set(id, []);
              spots.get(id).push(rec);
            });
            scan(item.children, item);
          }
        });
      };
      scan(parent.items, null);

      // 第二遍：为每个重复项挑一个「留下」的位置。
      const keepOrder = new Map();
      spots.forEach((list, id) => {
        if (list.length < 2) return;
        const owner = navOwnerFolderOf(id);
        let chosen = null;
        if (owner) {
          chosen = list.find((rec) => (owner.id && rec.folderId === owner.id)
            || (owner.name && rec.folderName === owner.name)) || null;
        }
        keepOrder.set(id, (chosen || list[0]).order);
      });
      if (!keepOrder.size) return;

      // 第三遍：按同样的深度优先顺序回放，丢掉非保留位置。
      let cursor = 0;
      const scrub = (items) => {
        const out = [];
        (items || []).forEach((item) => {
          if (!item || typeof item !== "object") return;
          if (item.type === "map") {
            const id = String(item.mapId || item.id || "");
            if (!id) return;
            const here = cursor++;
            if (keepOrder.has(id) && keepOrder.get(id) !== here) return;
            out.push(item);
            return;
          }
          if (item.type === "folder") {
            item.maps = (Array.isArray(item.maps) ? item.maps : []).filter((mapId) => {
              const id = String(mapId || "");
              if (!id) return false;
              const here = cursor++;
              if (keepOrder.has(id) && keepOrder.get(id) !== here) return false;
              return true;
            });
            item.children = scrub(item.children);
            if (item.maps.length || item.children.length) out.push(item);
            return;
          }
          out.push(item);
        });
        return out;
      };
      parent.items = scrub(parent.items);
    });
    return store;
  }

  // 一次性修复「红线跃迁触发亚空间遭遇」——它就是虚空舰舰桥那张卡片
  // （node:voidship-bridge 改名而来），底下原本挂着 6 张子地图。
  // 之前删除按 mapId 全列表清除，把舰桥里的那几张也连带删掉；上一版又误建了
  // 一个独立文件夹。这里把独立文件夹合回舰桥，并补回原本的 6 张。
  const WARP_BRIDGE_FOLDER_ID = "sub:voidship-bridge";
  const WARP_BRIDGE_MAPS = [
    "remaining-527cc8adcaa9", // 亚空间遭遇-舰桥纳垢
    "remaining-a20247065931", // 第二章宿舍袭击
    "remaining-0b0483d066f0", // 亚空间遭遇战-机仆
    "remaining-a7e9004c1b17", // 亚空间遭遇战-恶魔
    "remaining-83177cf4e88e", // 亚空间遭遇-底层甲板纳垢
    "remaining-b27510bc1130", // 亚空间遭遇袭击
  ];

  function restoreWarpEncounterFolder(store) {
    const keys = ["story:voidship", "system:voidship"];
    const parent = store.parents[keys[0]] || store.parents[keys[1]];
    if (!parent || Number(parent.warpRestoreVersion) >= 2) return store;
    // 这个文件夹现在就是用户要保留的分组；已有就原样保留，绝不再拆回舰桥。
    const keepWarpFolder = (parent.items || []).some((item) => item && item.type === "folder"
      && item.id === "sub:voidship-warp-encounters");
    if (keepWarpFolder) {
      parent.warpRestoreVersion = 2;
      if (store.parents[keys[0]]) store.parents[keys[0]] = parent;
      if (store.parents[keys[1]]) store.parents[keys[1]] = navClone(parent);
      return store;
    }
    const items = Array.isArray(parent.items) ? parent.items : (parent.items = []);
    // 上一版误建的独立文件夹：把图取出来，整条删掉
    const strayIndex = items.findIndex((item) => item && item.type === "folder"
      && item.id === "sub:voidship-warp-encounters");
    const strayMaps = strayIndex >= 0 ? (items[strayIndex].maps || []).slice() : [];
    if (strayIndex >= 0) items.splice(strayIndex, 1);
    let bridge = items.find((item) => item && item.type === "folder" && item.id === WARP_BRIDGE_FOLDER_ID);
    if (!bridge) {
      bridge = {
        type: "folder",
        id: WARP_BRIDGE_FOLDER_ID,
        nameKey: "node:voidship-bridge:name",
        name: { zh: "虚空舰舰桥", en: "Voidship Bridge" },
        maps: [],
        children: [],
      };
      items.unshift(bridge);
    }
    bridge.maps = WARP_BRIDGE_MAPS.slice();
    strayMaps.forEach((mapId) => {
      if (bridge.maps.indexOf(mapId) < 0) bridge.maps.push(mapId);
    });
    // “版本 4” 这类原本就在别处的图放回顶层，不丢也不占舰桥的 6 个位置
    if (items.indexOf(bridge) >= 0
      && !items.some((item) => item.type === "map" && String(item.mapId) === "remaining-cb9f4b6ac824")) {
      items.splice(items.indexOf(bridge) + 1, 0, { type: "map", mapId: "remaining-cb9f4b6ac824" });
    }
    // 其它文件夹不再各留一份亚空间遭遇
    items.forEach((item) => {
      if (!item || item === bridge || item.type !== "folder" || !Array.isArray(item.maps)) return;
      item.maps = item.maps.filter((id) => WARP_BRIDGE_MAPS.indexOf(String(id)) < 0);
    });
    parent.hidden = (Array.isArray(parent.hidden) ? parent.hidden : [])
      .filter((id) => WARP_BRIDGE_MAPS.indexOf(String(id)) < 0);
    delete parent.warpRestoreDone;
    parent.warpRestoreVersion = 2;
    if (store.parents[keys[0]]) store.parents[keys[0]] = parent;
    if (store.parents[keys[1]]) store.parents[keys[1]] = navClone(parent);
    return store;
  }

  function sourceNavLayout() {
    const layout = window.KORONUS_NAV_LAYOUT_DEFAULT;
    const version = String(window.KORONUS_NAV_LAYOUT_VERSION || "");
    if (!layout || typeof layout !== "object" || !layout.parents || !version) return null;
    return { layout, version };
  }

  function readNavLayoutStoreRaw() {
    const source = sourceNavLayout();
    // 地图顺序与文件夹是用户自己整理出来的资产。这里永远以本地布局为准：
    // 任何“锁定源布局 / 用源码覆盖本地”的开关都不允许再出现，否则用户右键
    // 排序、移出文件夹、拖拽分组会全部失效。源布局只在本地还没有任何布局时
    // 用来做一次首次播种。
    let raw = null;
    try {
      raw = localStorage.getItem(NAV_LAYOUT_STORAGE_KEY);
      const parsed = JSON.parse(raw || "{}");
      if (parsed && typeof parsed === "object") {
        if (!parsed.parents || typeof parsed.parents !== "object") parsed.parents = {};
        // 打包源码里带了作者当前的地图顺序/文件夹。旧浏览器里已经存过旧布局时，
        // 用源码版本补齐缺失的父组；已有本地布局必须优先，否则源码里稍旧的
        // 顺序会在点地图/刷新时把用户刚拖好的列表盖回去。
        if (source && parsed.baseVersion !== source.version) {
          // 同一张图的历史布局按 updatedAt 取新：源码里的新分组可以覆盖
          // 没有时间戳的旧缓存，但用户后来亲手改过的本地布局仍然优先。
          const sourceParents = source.layout.parents || {};
          const mergedParents = { ...navClone(sourceParents), ...parsed.parents };
          Object.keys(sourceParents).forEach((key) => {
            const sourceParent = sourceParents[key];
            const localParent = parsed.parents[key];
            const sourceTime = Number(sourceParent && sourceParent.updatedAt) || 0;
            const localTime = Number(localParent && localParent.updatedAt) || 0;
            if (!localParent || (sourceTime && sourceTime > localTime)) {
              mergedParents[key] = navClone(sourceParent);
            }
          });
          parsed.parents = mergedParents;
          parsed.baseVersion = source.version;
          parsed.version = 1;
          localStorage.setItem(NAV_LAYOUT_STORAGE_KEY, JSON.stringify(parsed));
        }
        return pruneRetiredNavMaps(parsed);
      }
    } catch {
      // 存储被写坏（半截 JSON / 多出一个括号）时，先留一份原始文本方便找回，
      // 再用源码布局重新播种。否则每次读取都退回源码，而坏值一直留在
      // localStorage 里，用户看到的顺序和文件夹就像“被还原”了。
      if (raw) {
        try {
          localStorage.setItem(`${NAV_LAYOUT_STORAGE_KEY}-corrupt`, raw);
        } catch {
          // 备份键写不进去也不影响下面重新播种
        }
        if (source) {
          const seeded = {
            version: 1,
            baseVersion: source.version,
            parents: navClone(source.layout.parents),
          };
          try {
            localStorage.setItem(NAV_LAYOUT_STORAGE_KEY, JSON.stringify(seeded));
          } catch {
            // private mode：内存里继续用源码布局
          }
          return pruneRetiredNavMaps(seeded);
        }
      }
    }
    if (source) {
      return pruneRetiredNavMaps({
        version: 1,
        baseVersion: source.version,
        parents: navClone(source.layout.parents),
      });
    }
    return { version: 1, parents: {} };
  }

  // 读到的布局先把「剧情 / 星系」两个入口的同一张地图合成并集，再交给渲染；
  // 合并结果有变化就顺手落盘，避免两个入口各自留一份旧列表、看起来像被还原。
  function readNavLayoutStore() {
    let raw = null;
    try {
      raw = localStorage.getItem(NAV_LAYOUT_STORAGE_KEY);
    } catch {
      raw = null;
    }
    const store = dedupeNavEntries(ensureFootfallIndoorNav(restoreWarpEncounterFolder(repairCommorraghNav(repairDlc4Nav(syncNavAliasParents(readNavLayoutStoreRaw()))))));
    try {
      const next = JSON.stringify(store);
      if (raw !== next) localStorage.setItem(NAV_LAYOUT_STORAGE_KEY, next);
    } catch {
      // 写不进去也不影响本次渲染
    }
    return store;
  }

  function writeNavLayoutStore(store, persistSource = false) {
    // 用户对地图做的任何整理（右键改序号、移出文件夹、拖拽分组、删除）都必须
    // 立刻落盘，并且以后也不能被任何开关、版本升级或渲染路径影响。这里不做
    // 任何“只读 / 锁定”判断。
    try {
      store.version = 1;
      syncNavAliasParents(store);
      repairCommorraghNav(store);
      repairDlc4Nav(store);
      dedupeNavEntries(store);
      const version = String(window.KORONUS_NAV_LAYOUT_VERSION || "");
      if (version) store.baseVersion = version;
      localStorage.setItem(NAV_LAYOUT_STORAGE_KEY, JSON.stringify(store));
    } catch {
      // storage is best effort; the current render still works
    }
    if (persistSource) persistNavLayoutToSource(store);
  }

  // 页面一加载就先并集一次：不管用户这次是从「星系」还是「剧情」入口进，
  // 两个入口的同一张地图立刻看到同一套文件夹与地图，之后谁改都不会让另一个
  // 入口显示旧列表（虚空舰被“吞”的老问题就在这里断根）。
  try {
    readNavLayoutStore();
  } catch (error) {
    console.warn("nav alias sync failed", error);
  }

  // ---------------------------------------------------------------------
  // 地图顺序 / 文件夹布局写回源文件。
  //
  // localStorage 只解决当前浏览器；作者需要把侧栏顺序和文件夹结构写回
  // 项目文件。已有「绑定项目文件」时并入 text-overrides.js；通过本地
  // 服务打开时走 POST /__save-nav-layout；直接双击 file:// 打开时用列表
  // 底部的绑定按钮连接一次，之后拖动 / 改名 / 新建文件夹都会自动写回。
  // ---------------------------------------------------------------------
  const NAV_SOURCE_DB = "koronus-nav-source";
  const NAV_SOURCE_STORE = "handles";
  const NAV_SOURCE_KEY = "custom-texts";
  let navSourceHandle = null;
  let navSourceHandleReady = false;
  let navSourceWriteChain = Promise.resolve();
  let navSourcePostTimer = 0;
  let navSourceLastPayload = "";
  let navSourceServerBroken = false;

  function navSourceDb() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) {
        reject(new Error("indexedDB unavailable"));
        return;
      }
      const request = indexedDB.open(NAV_SOURCE_DB, 1);
      request.onupgradeneeded = () => {
        if (!request.result.objectStoreNames.contains(NAV_SOURCE_STORE)) {
          request.result.createObjectStore(NAV_SOURCE_STORE);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error("indexedDB open failed"));
    });
  }

  async function navSourceLoadHandle() {
    const db = await navSourceDb();
    try {
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(NAV_SOURCE_STORE, "readonly");
        const request = tx.objectStore(NAV_SOURCE_STORE).get(NAV_SOURCE_KEY);
        request.onsuccess = () => resolve(request.result || null);
        request.onerror = () => reject(request.error || new Error("handle read failed"));
      });
    } finally {
      db.close();
    }
  }

  async function navSourceStoreHandle(handle) {
    const db = await navSourceDb();
    try {
      await new Promise((resolve, reject) => {
        const tx = db.transaction(NAV_SOURCE_STORE, "readwrite");
        tx.objectStore(NAV_SOURCE_STORE).put(handle, NAV_SOURCE_KEY);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error || new Error("handle write failed"));
      });
    } finally {
      db.close();
    }
  }

  function navSourceLayout(store) {
    const parents = {};
    const stored = store && store.parents && typeof store.parents === "object" ? store.parents : {};
    const defaults = (window.KORONUS_NAV_LAYOUT_DEFAULT && window.KORONUS_NAV_LAYOUT_DEFAULT.parents) || {};
    // localStorage 里可能只初始化了当前正在看的父组；写回源码时把默认
    // 父组补齐，避免一次拖动把其他星系/章节的布局从源码里抹掉。
    const source = { ...defaults, ...stored };
    Object.entries(source).forEach(([key, value]) => {
      if (!value || typeof value !== "object" || !Array.isArray(value.items)) return;
      const copy = navClone(value);
      delete copy.parentKey;
      delete copy.baseVersion;
      parents[key] = copy;
    });
    const layout = { version: 1, parents };
    if (window.KORONUS_NAV_LAYOUT_DEFAULT && window.KORONUS_NAV_LAYOUT_DEFAULT.dlc1Migrated) {
      layout.dlc1Migrated = true;
    }
    return layout;
  }

  function navSourceHash(text) {
    let hash = 2166136261;
    for (let index = 0; index < text.length; index += 1) {
      hash ^= text.charCodeAt(index);
      hash = Math.imul(hash, 16777619);
    }
    return (hash >>> 0).toString(16).padStart(8, "0");
  }

  function navSourceReplaceNavBlock(text, layout) {
    const payload = JSON.stringify(layout);
    const version = navSourceHash(payload);
    const block = `window.KORONUS_NAV_LAYOUT_VERSION = "${version}";\n` +
      `window.KORONUS_NAV_LAYOUT_DEFAULT = ${payload};\n`;
    // VERSION 与 DEFAULT 之间允许夹注释行：曾经因为这里夹了两行说明，
    // 正则匹配不到，用户的整理就写不回 custom-texts.js（只在 localStorage 里），
    // 换一次 exe / 清一次缓存就像被吞了。这里放宽到 800 字符以内任意内容。
    const pattern = /window\.KORONUS_NAV_LAYOUT_VERSION = "[^"]*";[\s\S]{0,800}?window\.KORONUS_NAV_LAYOUT_DEFAULT = [\s\S]*?;\r?\n\s*(?=\(function)/;
    if (!pattern.test(text)) throw new Error("custom-texts.js 中找不到导航布局块");
    return { text: text.replace(pattern, block), version };
  }

  function navSourceApplyToMemory(layout, version) {
    window.KORONUS_NAV_LAYOUT_DEFAULT = layout;
    if (version) window.KORONUS_NAV_LAYOUT_VERSION = version;
  }

  async function navSourceWriteHandle(handle, layout) {
    const file = await handle.getFile();
    const text = await file.text();
    const next = navSourceReplaceNavBlock(text, layout);
    const writable = await handle.createWritable();
    try {
      await writable.write(next.text);
    } finally {
      await writable.close();
    }
    navSourceApplyToMemory(layout, next.version);
    return next.version;
  }

  function navSourceQueueWrite(layout) {
    if (!navSourceHandle || !navSourceHandleReady) return;
    const handle = navSourceHandle;
    navSourceWriteChain = navSourceWriteChain
      .then(() => navSourceWriteHandle(handle, layout))
      .catch((error) => {
        console.warn("nav source write failed", error);
      });
  }

  function navSourcePost(layout) {
    if (!/^https?:$/.test(location.protocol) || navSourceServerBroken) return;
    const payload = JSON.stringify(layout);
    if (payload === navSourceLastPayload) return;
    navSourceLastPayload = payload;
    clearTimeout(navSourcePostTimer);
    navSourcePostTimer = setTimeout(async () => {
      /* offline-drop-start：仅本地开发服务器有写回接口，打包成单文件时整段剔除 */
      try {
        const response = await fetch("/__save-nav-layout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payload,
          cache: "no-store",
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const version = (await response.text()).trim();
        if (version) window.KORONUS_NAV_LAYOUT_VERSION = version;
      } catch (error) {
        navSourceServerBroken = true;
        console.warn("nav source endpoint unavailable", error);
      }
      /* offline-drop-end */
    }, 160);
  }

  function persistNavLayoutToSource(store) {
    // 已有「绑定项目文件」且已授权时，把侧栏布局一并写进 text-overrides.js；
    // 未绑定时，http 本地服务走写回接口，file:// 由列表底部按钮引导绑定。
    const bound = window.KoronusText
      && typeof window.KoronusText.isProjectFileBound === "function"
      && window.KoronusText.isProjectFileBound();
    if (bound && typeof window.KoronusText.syncProjectFile === "function") {
      window.KoronusText.syncProjectFile();
      return;
    }
    const layout = navSourceLayout(store);
    if (/^https?:$/.test(location.protocol)) {
      navSourcePost(layout);
      return;
    }
    if (navSourceHandle && navSourceHandleReady) {
      navSourceQueueWrite(layout);
    }
  }

  async function initNavSourceBinding() {
    try {
      const handle = await navSourceLoadHandle();
      if (!handle) return;
      let permission = "granted";
      if (typeof handle.queryPermission === "function") {
        permission = await handle.queryPermission({ mode: "readwrite" });
      }
      navSourceHandle = handle;
      navSourceHandleReady = permission === "granted";
    } catch (error) {
      console.warn("nav source handle unavailable", error);
    }
  }

  function navSourceNeedsBinding() {
    if (window.KoronusText && typeof window.KoronusText.bindProjectFile === "function") {
      return location.protocol === "file:" || navSourceServerBroken;
    }
    return (location.protocol === "file:" || navSourceServerBroken)
      && typeof window.showOpenFilePicker === "function";
  }

  async function navSourceBind() {
    if (typeof window.showOpenFilePicker !== "function") {
      showToast(state.language === "zh"
        ? "当前浏览器不支持写回本地文件，请用 python tools/serve.py 打开站点"
        : "This browser cannot write local files; open the site with python tools/serve.py");
      return;
    }
    try {
      const [handle] = await window.showOpenFilePicker({
        multiple: false,
        types: [{
          description: "custom-texts.js",
          accept: { "text/javascript": [".js"] },
        }],
      });
      if (!handle) return;
      navSourceHandle = handle;
      navSourceHandleReady = true;
      await navSourceStoreHandle(handle);
      const layout = navSourceLayout(readNavLayoutStore());
      await navSourceWriteHandle(handle, layout);
      renderNavigationList();
      showToast(state.language === "zh"
        ? "已连接 custom-texts.js，之后调整地图顺序或文件夹会自动写回"
        : "custom-texts.js connected; map/folder changes now save back automatically");
    } catch (error) {
      if (error && error.name === "AbortError") return;
      console.warn("nav source bind failed", error);
      showToast(state.language === "zh"
        ? "连接 custom-texts.js 失败"
        : "Could not connect custom-texts.js");
    }
  }

  function navSourceButton() {
    if (window.KoronusText && typeof window.KoronusText.bindProjectFile === "function") {
      const bound = window.KoronusText.isProjectFileBound?.() === true;
      const label = bound
        ? (state.language === "zh" ? "项目文件已绑定 · 立即写回地图顺序" : "Project file bound · write map order now")
        : (state.language === "zh" ? "绑定项目文件 · 写回地图顺序/文件夹" : "Bind project file · save map order/folders");
      const button = makeElement("button", "location-nav-restore location-nav-source", label);
      button.type = "button";
      button.title = state.language === "zh"
        ? "绑定 assets/data/text-overrides.js；之后地图顺序、文件夹和文案改动都会自动写回"
        : "Bind assets/data/text-overrides.js; map order, folders and text edits will then save back automatically";
      button.addEventListener("click", async () => {
        try {
          if (window.KoronusText.isProjectFileBound?.()) window.KoronusText.syncProjectFile();
          else await window.KoronusText.bindProjectFile();
        } catch (error) {
          console.warn("nav project file bind failed", error);
        } finally {
          const nowBound = window.KoronusText.isProjectFileBound?.() === true;
          button.textContent = nowBound
            ? (state.language === "zh" ? "项目文件已绑定 · 立即写回地图顺序" : "Project file bound · write map order now")
            : (state.language === "zh" ? "绑定项目文件 · 写回地图顺序/文件夹" : "Bind project file · save map order/folders");
        }
      });
      return button;
    }
    const label = navSourceHandle && navSourceHandleReady
      ? (state.language === "zh" ? "源码已连接 · 点此更换 custom-texts.js" : "Source connected · change custom-texts.js")
      : (state.language === "zh" ? "写回源码 custom-texts.js" : "Write back to custom-texts.js");
    const button = makeElement("button", "location-nav-restore location-nav-source", label);
    button.type = "button";
    button.title = state.language === "zh"
      ? "选择项目根目录的 custom-texts.js；绑定后地图顺序与文件夹改动会自动写回"
      : "Choose the project's custom-texts.js; map order and folder changes will save back automatically";
    button.addEventListener("click", navSourceBind);
    return button;
  }

  function navParentKey(current, entry) {
    if (!current) return "";
    if (current.kind === "system") return `system:${current.id}`;
    if (current.kind === "story") return `story:${current.id}`;
    if (current.kind === "sublocation" && current.context) {
      return `${current.context.parentKind}:${current.context.parentId}`;
    }
    if (current.kind === "map" && entry) {
      const story = storyOfMap(entry);
      if (story) return `story:${story.id}`;
      const system = parentSystem();
      if (system) return `system:${system.id}`;
    }
    return "";
  }

  function navDefaultLayout(items) {
    const seen = new Set();
    function buildSub(sublocation) {
      if (!sublocation || typeof sublocation !== "object") return null;
      const id = String(sublocation.id || sublocation.name?.en || sublocation.name?.zh || "");
      if (!id) return null;
      const maps = sublocationMapIds(sublocation).filter((mapId) => {
        if (seen.has(String(mapId))) return false;
        seen.add(String(mapId));
        return true;
      });
      const children = sublocationsOf(sublocation)
        .map((child) => buildSub(child))
        .filter(Boolean);
      if (!maps.length && !children.length) return null;
      return {
        type: "folder",
        id: `sub:${id}`,
        nameKey: `node:${id}:name`,
        name: sublocation.name || {},
        maps,
        children,
      };
    }
    const entries = [];
    for (const item of items || []) {
      if (item.sublocation) {
        const folder = buildSub(item.sublocation);
        if (folder) entries.push(folder);
      } else if (item.map && !seen.has(String(item.map.id))) {
        seen.add(String(item.map.id));
        entries.push({ type: "map", mapId: item.map.id });
      }
    }
    return { version: 1, items: entries };
  }

  function navLayoutMapIds(items, out) {
    for (const item of items || []) {
      if (item.type === "map" && item.mapId) out.add(String(item.mapId));
      else if (item.type === "folder") {
        for (const mapId of item.maps || []) out.add(String(mapId));
        navLayoutMapIds(item.children || [], out);
      }
    }
    return out;
  }

  // Where the generated layout would put each map.  When a stored (older)
  // layout is missing a newly extracted map, put it back under the same
  // sublocation folder instead of dropping it at the top level of the ship.
  function navDefaultMapParents(items, parentId = null, out = new Map()) {
    for (const item of items || []) {
      if (item.type === "map" && item.mapId && !out.has(String(item.mapId))) {
        out.set(String(item.mapId), parentId);
      } else if (item.type === "folder") {
        for (const mapId of item.maps || []) {
          if (!out.has(String(mapId))) out.set(String(mapId), item.id);
        }
        navDefaultMapParents(item.children || [], item.id, out);
      }
    }
    return out;
  }

  function navNormalizeLayout(layout, defaults) {
    const next = navClone(layout || {});
    if (!Array.isArray(next.items)) next.items = [];
    delete next.deleted;
    const present = navLayoutMapIds(next.items, new Set());
    // 用户右键删掉的地图记在 hidden 里：列表成员仍由数据决定，但这些图不再
    // 自动补回来，否则删完下一帧又被“缺失补全”塞回列表。
    const hidden = new Set(
      (Array.isArray(next.hidden) ? next.hidden : []).map(String),
    );
    next.hidden = [...hidden];
    const defaultParents = navDefaultMapParents(defaults.items);
    for (const mapId of navLayoutMapIds(defaults.items, new Set())) {
      if (present.has(mapId) || hidden.has(mapId)) continue;
      const parentId = defaultParents.get(String(mapId));
      const folder = parentId ? navFindFolder(next.items, parentId) : null;
      if (folder) {
        folder.maps = Array.isArray(folder.maps) ? folder.maps : [];
        if (!folder.maps.some((id) => String(id) === String(mapId))) folder.maps.push(mapId);
      } else {
        next.items.push({ type: "map", mapId });
      }
    }
    // 全部地图都被用户删掉时不要退回默认布局（那会把删掉的图全放回来）。
    if (!next.items.length && !hidden.size) return navClone(defaults);
    return next;
  }

  function navPruneEmptyFolders(items) {
    return (items || []).filter((item) => {
      if (!item || item.type !== "folder") return Boolean(item);
      item.maps = Array.isArray(item.maps) ? item.maps : [];
      item.children = navPruneEmptyFolders(item.children || []);
      return item.maps.length > 0 || item.children.length > 0;
    });
  }

  // Old layouts may still hold the former `sub:voidship-dlc1` folder and its
  // maps. Strip both from the voidship tree; DLC1 now owns them from its own
  // story entry.
  const DLC1_PARENT_KEY = "story:dlc1";
  // 虚空舰和「DLC1-虚空之影」入口曾经挂着同一批地图，两边都能看到。去重后
  // 这批图只归虚空之影：虚空舰里既有的条目要剔掉，剔掉的 id 还要记进 hidden，
  // 否则 navNormalizeLayout 会按数据把同一张图补回来。
  // 判定集合 = 硬编码旧列表 ∪ 虚空之影入口当前成员，避免以后再漏（曾漏过
  // remaining-a8d08a2defcd）。
  function voidshipBannedMapIds() {
    const banned = new Set(DLC1_MAP_IDS);
    const defaults = window.KORONUS_NAV_LAYOUT_DEFAULT;
    const entry = defaults && defaults.parents && defaults.parents[DLC1_PARENT_KEY];
    if (entry) navLayoutMapIds(entry.items || [], banned);
    return banned;
  }

  function navPurgeDlc1FromVoidship(layout, parentKey) {
    if (!layout || !Array.isArray(layout.items)) return false;
    if (parentKey !== "story:voidship" && parentKey !== "system:voidship") return false;
    const banned = voidshipBannedMapIds();
    let changed = false;
    const dropped = new Set();
    const walk = (items) => (items || []).filter((item) => {
      if (!item) return false;
      if (item.type === "folder" && item.id === "sub:voidship-dlc1") {
        changed = true;
        for (const mapId of item.maps || []) dropped.add(String(mapId));
        navLayoutMapIds(item.children || [], dropped);
        return false;
      }
      if (item.type === "map" && banned.has(String(item.mapId))) {
        changed = true;
        dropped.add(String(item.mapId));
        return false;
      }
      if (item.type === "folder") {
        const before = Array.isArray(item.maps) ? item.maps.length : 0;
        item.maps = (item.maps || []).filter((mapId) => {
          if (!banned.has(String(mapId))) return true;
          dropped.add(String(mapId));
          return false;
        });
        if (item.maps.length !== before) changed = true;
        item.children = walk(item.children || []);
        // 去重后空掉的文件夹不该继续留在列表里
        if (!item.maps.length && !item.children.length) {
          changed = true;
          return false;
        }
      }
      return true;
    });
    layout.items = walk(layout.items);
    if (dropped.size) {
      const hidden = new Set((Array.isArray(layout.hidden) ? layout.hidden : []).map(String));
      for (const mapId of dropped) hidden.add(mapId);
      if (hidden.size !== (Array.isArray(layout.hidden) ? layout.hidden.length : 0)) {
        layout.hidden = [...hidden];
      }
    }
    return changed;
  }

  // 一次性恢复：DLC1「虚空之影」入口曾被整片清空。删除记的是 mapId 墓碑，
  // 而虚空舰列表里挂过同一批 id，墓碑一生效，入口就没有成员可渲染。
  // 只在入口连一张地图都不剩时用默认布局重建一次，之后不再插手用户改动。
  function navRestoreDlc1Entry(layout, parentKey) {
    if (parentKey !== DLC1_PARENT_KEY) return false;
    if (!layout || !Array.isArray(layout.items)) return false;
    if (Number(layout.dlc1RestoreVersion) >= 1) return false;
    layout.dlc1RestoreVersion = 1;
    const source = window.KORONUS_NAV_LAYOUT_DEFAULT;
    const fallback = (source && source.parents && source.parents[DLC1_PARENT_KEY]) || null;
    if (!fallback || !Array.isArray(fallback.items)) return true;
    const wanted = navLayoutMapIds(fallback.items, new Set());
    const present = navLayoutMapIds(layout.items, new Set());
    const hidden = new Set((Array.isArray(layout.hidden) ? layout.hidden : []).map(String));
    const blocked = [...wanted].filter((mapId) => !present.has(mapId) && hidden.has(mapId));
    // 删掉一两张是正常整理；过半成员被墓碑挡掉，才是这个入口被整片清空。
    if (blocked.length * 2 < wanted.size) return true;
    // 默认布局自己带的墓碑（不是这次误删的那批）要一并继承，否则被它藏起来的
    // 图会随着重建重新冒出来。
    const inherited = (Array.isArray(fallback.hidden) ? fallback.hidden : [])
      .map(String).filter((mapId) => !wanted.has(mapId));
    layout.hidden = [...new Set([...[...hidden].filter((mapId) => !wanted.has(mapId)), ...inherited])];
    layout.items = navClone(fallback.items);
    // 用户自己加进这个入口的东西不丢，接在默认列表后面。
    for (const mapId of present) {
      if (!wanted.has(mapId)) layout.items.push({ type: "map", mapId });
    }
    return true;
  }

  // 序章是一条跨原生子地点的线性流程，数据里这几张图分别挂在“军官甲板 /
  // 授状大厅 / 导航者圣所 / 舰桥”各自的子地点下，列表上看不出顺序。
  // 这里按流程顺序把它们收进一个「序章」文件夹，放在虚空舰列表最前面。
  const PROLOGUE_FOLDER_ID = "prologue";
  // 「常驻舰桥」不放进序章：它是虚空舰的默认落地图，点进虚空舰就该先看到它。
  // 以前它被序章流程吞进去，导致虚空舰列表第一项是序章文件夹，点进去落在
  // 「军官甲板」那张图上；现在舰桥固定在列表顶端，序章只保留线性流程的地图。
  const PROLOGUE_SEQUENCE = [
    "voidship-officers-deck",       // 跟随昆拉德、见西奥多拉
    "voidship-warrant-chamber",     // 授状大厅：继承仪式
    "voidship-navigators-sanctum",  // 导航者圣所
    "voidship-lord-captains-quarters", // 领主舰长宿舍（西奥多拉）
  ];

  const VOIDSHIP_ENTRY_MAP = "voidship-bridge";
  const VOIDSHIP_PARENT_KEYS = ["story:voidship", "system:voidship"];

  // 入口重定向表：打开这个「地点」时实际落地到哪张地图。目前只有虚空舰——
  // 整舰概览图只有一圈通往各甲板的入口，点进去看不到舰内信息。
  // 返回键也读同一张表，否则「回退到入口」会被重定向回原图，变成原地不动。
  function entryRedirectMap(kind, id) {
    if ((kind === "system" || kind === "story") && id === "voidship"
      && findMap(VOIDSHIP_ENTRY_MAP)) {
      return VOIDSHIP_ENTRY_MAP;
    }
    return "";
  }

  // 「常驻舰桥」从序章文件夹里提出来，并固定到虚空舰列表首位。幂等：
  // 旧存档每次渲染都会再检查一遍，防止被并集同步把舰桥副本塞回序章。
  function navEnsureVoidshipEntry(layout, parentKey) {
    if (!VOIDSHIP_PARENT_KEYS.includes(parentKey)) return false;
    if (!layout || !Array.isArray(layout.items)) return false;
    let changed = Number(layout.voidshipEntryVersion) < 1;
    layout.voidshipEntryVersion = 1;
    const hidden = new Set((Array.isArray(layout.hidden) ? layout.hidden : []).map(String));
    if (hidden.has(VOIDSHIP_ENTRY_MAP) || !findMap(VOIDSHIP_ENTRY_MAP)) return changed;
    const prologue = navFindFolder(layout.items, PROLOGUE_FOLDER_ID);
    if (prologue && Array.isArray(prologue.maps)) {
      const kept = prologue.maps.filter((mapId) => String(mapId) !== VOIDSHIP_ENTRY_MAP);
      if (kept.length !== prologue.maps.length) {
        prologue.maps = kept;
        changed = true;
      }
    }
    const atTop = layout.items.some((item) => (
      item && item.type === "map" && String(item.mapId) === VOIDSHIP_ENTRY_MAP
    ));
    if (!atTop) {
      layout.items.unshift({ type: "map", mapId: VOIDSHIP_ENTRY_MAP });
      changed = true;
    }
    return changed;
  }

  function navApplyPrologueFolder(layout, parentKey) {
    if (parentKey !== "story:voidship" && parentKey !== "system:voidship") return false;
    if (!layout || !Array.isArray(layout.items)) return false;
    // 只播种一次。用户把序章里的地图拖出去、或把序章文件夹删掉后，
    // 不能下一次渲染又把这个文件夹和地图塞回来。
    if (layout.prologueInitialized || layout.prologueRemoved) return false;
    if (navFindFolder(layout.items, PROLOGUE_FOLDER_ID)) {
      layout.prologueInitialized = true;
      return true;
    }
    const hidden = new Set((Array.isArray(layout.hidden) ? layout.hidden : []).map(String));
    const present = navLayoutMapIds(layout.items, new Set());
    const maps = PROLOGUE_SEQUENCE.filter((mapId) => present.has(mapId) && !hidden.has(mapId));
    layout.prologueInitialized = true;
    if (maps.length < 2) return true;
    for (const mapId of maps) navRemoveMap(layout, mapId);
    layout.items = navPruneEmptyFolders(layout.items);
    layout.items.unshift({
      type: "folder",
      id: PROLOGUE_FOLDER_ID,
      nameKey: "",
      name: { zh: "序章", en: "Prologue" },
      maps,
      children: [],
    });
    return true;
  }

  function navFilterLayoutToMapIds(layout, allowedIds) {
    if (!layout) return false;
    const allowed = allowedIds instanceof Set ? allowedIds : new Set(allowedIds || []);
    let changed = false;
    const filterItems = (items) => (items || []).filter((item) => {
      if (!item) {
        changed = true;
        return false;
      }
      if (item.type === "map") {
        if (allowed.has(String(item.mapId))) return true;
        changed = true;
        return false;
      }
      if (item.type === "folder") {
        const before = Array.isArray(item.maps) ? item.maps.length : 0;
        item.maps = (item.maps || []).filter((mapId) => allowed.has(String(mapId)));
        if (item.maps.length !== before) changed = true;
        item.children = filterItems(item.children || []);
        if (item.maps.length || item.children.length) return true;
        changed = true;
        return false;
      }
      return true;
    });
    layout.items = filterItems(layout.items);
    return changed;
  }

  function navLayoutFor(parentKey, items) {
    const store = readNavLayoutStore();
    const defaults = navDefaultLayout(items);
    let layout = store.parents[parentKey];
    if (!layout || !Array.isArray(layout.items)) {
      // 该父键没有本地布局时，先看同一父级的另一份列表（system/story、章节），
      // 有覆盖当前列表的就沿用，最后才退回原生顺序。
      const sibling = navSiblingLayout(store, parentKey, items);
      if (sibling) layout = sibling;
    }
    layout = layout && Array.isArray(layout.items)
      ? navNormalizeLayout(layout, defaults)
      : defaults;
    if (navPurgeDlc1FromVoidship(layout, parentKey)) {
      // normalize 返回的是副本，必须写回 store，否则去重结果只活到下一次渲染。
      store.parents[parentKey] = layout;
      // story / system 两份布局会被整份同步（取 updatedAt 较新的一侧），只清一份
      // 会被另一份原样盖回来。两侧一起清。
      const aliasKey = parentKey === "story:voidship" ? "system:voidship" : "story:voidship";
      if (store.parents[aliasKey]) navPurgeDlc1FromVoidship(store.parents[aliasKey], aliasKey);
      writeNavLayoutStore(store);
    }
    if (navApplyPrologueFolder(layout, parentKey)) {
      store.parents[parentKey] = layout;
      writeNavLayoutStore(store);
    }
    if (navEnsureVoidshipEntry(layout, parentKey)) {
      store.parents[parentKey] = layout;
      // story / system 两份布局会被并集同步合并，必须一起清理，
      // 否则另一份里的序章副本下一次渲染又被并回来。
      const aliasKey = parentKey === "story:voidship" ? "system:voidship" : "story:voidship";
      if (store.parents[aliasKey]) navEnsureVoidshipEntry(store.parents[aliasKey], aliasKey);
      writeNavLayoutStore(store);
    }
    if (navRestoreDlc1Entry(layout, parentKey)) {
      store.parents[parentKey] = layout;
      writeNavLayoutStore(store);
    }
    navRenderedLayout = { ...navClone(layout), parentKey };
    return layout;
  }

  function navWritableLayout(parentKey) {
    const store = readNavLayoutStore();
    let layout = store.parents[parentKey];
    // 编辑必须以「当前渲染出来的布局」为基线。渲染时会按数据补回新增地图，
    // 而 localStorage 里可能是旧版（只有前 3 张）。若直接改旧布局，第 4 张及
    // 之后的图会在下一次渲染时被当成“缺失”重新追加到末尾，于是看上去序号
    // 永远改不到 3 以后。这里先把缺失的地图并回存储布局再做拖动/删除。
    if (navRenderedLayout && navRenderedLayout.parentKey === parentKey) {
      const rendered = navClone(navRenderedLayout);
      delete rendered.parentKey;
      const hidden = new Set((Array.isArray(rendered.hidden) ? rendered.hidden : []).map(String));
      if (!layout || !Array.isArray(layout.items)) {
        layout = rendered;
      } else {
        const have = navLayoutMapIds(layout.items, new Set());
        for (const mapId of navLayoutMapIds(rendered.items, new Set())) {
          if (have.has(mapId) || hidden.has(String(mapId))) continue;
          const parentId = navDefaultMapParents(rendered.items).get(String(mapId));
          const folder = parentId ? navFindFolder(layout.items, parentId) : null;
          if (folder) {
            folder.maps = Array.isArray(folder.maps) ? folder.maps : [];
            folder.maps.push(mapId);
          } else {
            layout.items.push({ type: "map", mapId });
          }
        }
      }
      store.parents[parentKey] = layout;
    }
    if ((!layout || !Array.isArray(layout.items)) && navRenderedLayout
      && navRenderedLayout.parentKey === parentKey) {
      layout = navClone(navRenderedLayout);
      delete layout.parentKey;
      store.parents[parentKey] = layout;
    }
    return { store, layout };
  }

  function navPersistLayout(store, parentKey, layout) {
    // 记下这次编辑的时间：两个入口（剧情 / 星系）同步时以最近编辑的一侧为准，
    // 删除、移出文件夹、改序号都按这份整体生效，不会被另一侧的旧列表补回来。
    layout.updatedAt = Date.now();
    store.parents[parentKey] = layout;
    writeNavLayoutStore(store, true);
    navRenderedLayout = { ...navClone(layout), parentKey };
  }

  function navFindFolder(items, folderId) {
    for (const item of items || []) {
      if (item.type !== "folder") continue;
      if (String(item.id) === String(folderId)) return item;
      const found = navFindFolder(item.children || [], folderId);
      if (found) return found;
    }
    return null;
  }

  function navRemoveMapFromFolder(folder, mapId) {
    // 同一个文件夹里可能有两份同一张图（以前拖动/合并会留下重复条目）。
    // 以前这里用 filter 一次删光，用户删掉其中一条，另一条也跟着消失——
    // 虚空舰「序章宿舍本来两个、删一个两个都没了」就是这么来的。
    // 现在只删第一条，剩下的重复条目留在原地，由用户自己决定要不要再删。
    let removed = false;
    const maps = Array.isArray(folder.maps) ? folder.maps : [];
    for (let index = 0; index < maps.length; index += 1) {
      if (String(maps[index]) === String(mapId)) {
        maps.splice(index, 1);
        removed = true;
        break;
      }
    }
    folder.maps = maps;
    if (removed) return true;
    for (const child of folder.children || []) {
      if (navRemoveMapFromFolder(child, mapId)) return true;
    }
    return false;
  }

  function navRemoveMap(layout, mapId) {
    let removed = false;
    layout.items = (layout.items || []).filter((item) => {
      if (item.type === "map" && String(item.mapId) === String(mapId)) {
        removed = true;
        return false;
      }
      if (item.type === "folder" && navRemoveMapFromFolder(item, mapId)) removed = true;
      return true;
    });
    return removed;
  }

  // 只在指定容器里移除一张图：folderId 有值就只动那个文件夹，没值就只动顶层。
  // 同一张图经常同时出现在几个文件夹里（亚空间遭遇就同时挂在舰桥、底层甲板、
  // 宏炮区域和专用的红线跃迁文件夹），以前一律按 mapId 全列表删除，删一处
  // 别处也跟着没了。移动、移出、改序号、分组、删除全部走这个带作用域的版本。
  function navRemoveMapIn(layout, mapId, folderId) {
    if (!layout) return false;
    if (folderId) {
      const folder = navFindFolder(layout.items, folderId);
      if (!folder) return false;
      return navRemoveMapFromFolder(folder, mapId);
    }
    let removed = false;
    const items = Array.isArray(layout.items) ? layout.items : [];
    for (let index = 0; index < items.length; index += 1) {
      const item = items[index];
      if (item && item.type === "map" && String(item.mapId) === String(mapId)) {
        items.splice(index, 1);
        removed = true;
        break;
      }
    }
    layout.items = items;
    return removed;
  }

  function navRemoveFolderFromItems(items, folderId) {
    for (let index = 0; index < (items || []).length; index += 1) {
      const item = items[index];
      if (!item || item.type !== "folder") continue;
      if (String(item.id) === String(folderId)) {
        items.splice(index, 1);
        return item;
      }
      const removed = navRemoveFolderFromItems(item.children || [], folderId);
      if (removed) return removed;
    }
    return null;
  }

  function navRemoveFolder(layout, folderId) {
    return navRemoveFolderFromItems(layout.items || [], folderId);
  }

  function navFolderContainsId(folder, folderId) {
    if (!folder) return false;
    if (String(folder.id) === String(folderId)) return true;
    return (folder.children || []).some((child) => navFolderContainsId(child, folderId));
  }

  function navInsertFolder(layout, folder, drop) {
    if (!drop || drop.type !== "folder-order") return false;
    if (drop.containerFolderId && navFolderContainsId(folder, drop.containerFolderId)) return false;
    let items = layout.items || [];
    if (drop.containerFolderId) {
      const parent = navFindFolder(layout.items, drop.containerFolderId);
      if (!parent) return false;
      parent.children = Array.isArray(parent.children) ? parent.children : [];
      items = parent.children;
    }
    const keyOf = (item) => item.type === "map" ? `map:${item.mapId}` : `folder:${item.id}`;
    let index = -1;
    if (drop.beforeItemKey) index = items.findIndex((item) => keyOf(item) === drop.beforeItemKey);
    if (index < 0 && drop.afterItemKey) {
      const after = items.findIndex((item) => keyOf(item) === drop.afterItemKey);
      if (after >= 0) index = after + 1;
    }
    if (index < 0 && Number.isInteger(drop.index)) index = drop.index;
    items.splice(
      Math.max(0, Math.min(index >= 0 ? index : items.length, items.length)),
      0,
      folder,
    );
    return true;
  }

  function navMoveFolder(parentKey, folderId, drop) {
    if (!parentKey || !drop || drop.type !== "folder-order") return false;
    const { store, layout } = navWritableLayout(parentKey);
    if (!layout) return false;
    const folder = navRemoveFolder(layout, folderId);
    if (!folder) return false;
    if (!navInsertFolder(layout, folder, drop)) return false;
    layout.items = navPruneEmptyFolders(layout.items);
    navPersistLayout(store, parentKey, layout);
    return true;
  }

  function navInsertMap(layout, mapId, drop) {
    if (!drop) return false;
    if (drop.type === "folder") {
      const folder = navFindFolder(layout.items, drop.folderId);
      if (!folder) return false;
      folder.maps = Array.isArray(folder.maps) ? folder.maps : [];
      const index = drop.beforeMapId ? folder.maps.indexOf(drop.beforeMapId) : -1;
      if (index >= 0) folder.maps.splice(index, 0, mapId);
      else folder.maps.push(mapId);
      return true;
    }
    if (drop.type === "map") {
      const index = (layout.items || []).findIndex(
        (item) => item.type === "map" && String(item.mapId) === String(drop.beforeMapId),
      );
      const entry = { type: "map", mapId };
      if (index >= 0) layout.items.splice(index, 0, entry);
      else layout.items.push(entry);
      return true;
    }
    if (drop.type === "root") {
      const keyOf = (item) => item.type === "map" ? `map:${item.mapId}` : `folder:${item.id}`;
      let index = -1;
      if (drop.beforeItemKey) index = layout.items.findIndex((item) => keyOf(item) === drop.beforeItemKey);
      if (index < 0 && drop.afterItemKey) {
        const after = layout.items.findIndex((item) => keyOf(item) === drop.afterItemKey);
        if (after >= 0) index = after + 1;
      }
      if (index < 0 && Number.isInteger(drop.index)) index = drop.index;
      layout.items.splice(
        Math.max(0, Math.min(index >= 0 ? index : layout.items.length, layout.items.length)),
        0,
        { type: "map", mapId },
      );
      return true;
    }
    layout.items.push({ type: "map", mapId });
    return true;
  }

  function navMoveMap(parentKey, mapId, drop, sourceFolderId = null) {
    if (!parentKey || !drop) return false;
    const { store, layout } = navWritableLayout(parentKey);
    if (!layout) return false;
    // Dropping one top-level map ONTO another top-level map is a grouping
    // gesture. Inside a folder it must reorder the folder instead, and a map
    // dragged out to the sidebar must stay an independent top-level card.
    const canGroup = drop.group && drop.type === "map"
      && !sourceFolderId && !drop.folderId;
    if (canGroup) {
      if (!navGroupMapOnto(layout, parentKey, mapId, drop, sourceFolderId)) return false;
      layout.items = navPruneEmptyFolders(layout.items);
      navPersistLayout(store, parentKey, layout);
      return true;
    }
    let targetDrop = drop;
    if (drop.type === "map") {
      targetDrop = drop.folderId
        ? { type: "folder", folderId: drop.folderId, beforeMapId: drop.beforeMapId }
        : { type: "map", beforeMapId: drop.beforeMapId };
    }
    if (!navRemoveMapIn(layout, mapId, sourceFolderId)) return false;
    if (!navInsertMap(layout, mapId, targetDrop)) return false;
    layout.items = navPruneEmptyFolders(layout.items);
    navPersistLayout(store, parentKey, layout);
    return true;
  }

  function navDetachMapToRoot(parentKey, mapId, sourceFolderId = null) {
    if (!parentKey) return false;
    const { store, layout } = navWritableLayout(parentKey);
    if (!layout || !navRemoveMapIn(layout, mapId, sourceFolderId)) return false;
    layout.items = Array.isArray(layout.items) ? layout.items : [];
    layout.items.push({ type: "map", mapId });
    layout.items = navPruneEmptyFolders(layout.items);
    navPersistLayout(store, parentKey, layout);
    return true;
  }

  function navNewGroupFolder(parentKey, targetMapId, sourceMapId) {
    const suffix = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
    const targetName = mapNamePair(findMap(targetMapId)) || localizedPair(findMap(targetMapId)?.name);
    return {
      type: "folder",
      id: `group-${suffix}`,
      nameKey: `nav-folder:${parentKey}:group-${suffix}:name`,
      // The folder takes the drop target's name; the target map stays inside it.
      name: targetName || { zh: "新建文件夹", en: "New folder" },
      maps: [targetMapId, sourceMapId],
      children: [],
    };
  }

  function navGroupMapOnto(layout, parentKey, sourceMapId, drop, sourceFolderId = null) {
    const targetMapId = drop && drop.beforeMapId;
    if (!targetMapId || String(targetMapId) === String(sourceMapId)) return false;
    const targetFolder = drop.folderId ? navFindFolder(layout.items, drop.folderId) : null;
    if (drop.folderId && !targetFolder) return false;
    if (!navRemoveMapIn(layout, sourceMapId, sourceFolderId || (drop && drop.sourceFolderId) || null)) return false;

    const folder = navNewGroupFolder(parentKey, targetMapId, sourceMapId);
    if (targetFolder) {
      const maps = Array.isArray(targetFolder.maps) ? targetFolder.maps : (targetFolder.maps = []);
      const targetIndex = maps.findIndex((id) => String(id) === String(targetMapId));
      if (targetIndex < 0) return false;
      maps.splice(targetIndex, 1);
      targetFolder.children = Array.isArray(targetFolder.children) ? targetFolder.children : [];
      targetFolder.children.push(folder);
      return true;
    }

    const targetIndex = (layout.items || []).findIndex(
      (item) => item.type === "map" && String(item.mapId) === String(targetMapId),
    );
    if (targetIndex < 0) return false;
    layout.items.splice(targetIndex, 1, folder);
    return true;
  }

  function navSetMapOrder(parentKey, mapId, requestedOrder, folderId) {
    if (!parentKey) return false;
    const { store, layout } = navWritableLayout(parentKey);
    if (!layout) return false;
    const order = Math.max(1, Math.round(Number(requestedOrder) || 1));
    if (folderId) {
      const folder = navFindFolder(layout.items, folderId);
      if (!folder) return false;
      const maps = Array.isArray(folder.maps) ? folder.maps : (folder.maps = []);
      const current = maps.findIndex((id) => String(id) === String(mapId));
      if (current < 0) return false;
      maps.splice(current, 1);
      maps.splice(Math.min(order - 1, maps.length), 0, mapId);
      navPersistLayout(store, parentKey, layout);
      return true;
    }
    const current = (layout.items || []).findIndex(
      (item) => item.type === "map" && String(item.mapId) === String(mapId),
    );
    if (current < 0) return false;
    navRemoveMapIn(layout, mapId, null);
    layout.items.splice(Math.min(order - 1, layout.items.length), 0, { type: "map", mapId });
    navPersistLayout(store, parentKey, layout);
    return true;
  }

  // ---- 文件夹：右键调整位置 / 解散 -----------------------------------------
  // 文件夹和地图共用同一份布局，序号就是它在「所在容器」里的位置（顶层列表
  // 或父文件夹的 children），因此两者的右键菜单可以完全对称。
  function navFindFolderScope(items, folderId, parent) {
    const list = items || [];
    for (let index = 0; index < list.length; index += 1) {
      const item = list[index];
      if (!item || item.type !== "folder") continue;
      if (String(item.id) === String(folderId)) return { list, index, folder: item, parent };
      const found = navFindFolderScope(item.children, folderId, item);
      if (found) return found;
    }
    return null;
  }

  function navSetFolderOrder(parentKey, folderId, requestedOrder) {
    if (!parentKey) return false;
    const { store, layout } = navWritableLayout(parentKey);
    if (!layout) return false;
    const scope = navFindFolderScope(layout.items, folderId);
    if (!scope) return false;
    const order = Math.max(1, Math.round(Number(requestedOrder) || 1));
    const [folder] = scope.list.splice(scope.index, 1);
    scope.list.splice(Math.min(order - 1, scope.list.length), 0, folder);
    navPersistLayout(store, parentKey, layout);
    return true;
  }

  // 删除文件夹：连同里面的地图一起永久从当前列表移除，不留“还原”入口。
  // hidden 只作为内部墓碑，防止默认布局补全把它们塞回来。
  function navDeleteFolder(parentKey, folderId) {
    if (!parentKey) return null;
    const { store, layout } = navWritableLayout(parentKey);
    if (!layout) return null;
    const scope = navFindFolderScope(layout.items, folderId);
    if (!scope) return null;
    const mapIds = [];
    const collect = (folder) => {
      for (const mapId of folder.maps || []) mapIds.push(String(mapId));
      for (const child of folder.children || []) collect(child);
    };
    collect(scope.folder);
    const removed = navRemoveFolder(layout, folderId);
    if (!removed) return null;
    // 只删这个文件夹本身和它里面的地图；别处（其它文件夹 / 顶层）的同名地图
    // 原样保留。以前这里会按 mapId 把全列表的同名图一起删掉。
    if (String(folderId) === PROLOGUE_FOLDER_ID) layout.prologueRemoved = true;
    layout.hidden = Array.isArray(layout.hidden) ? layout.hidden : [];
    for (const mapId of mapIds) {
      if (!layout.hidden.some((id) => String(id) === mapId)) layout.hidden.push(mapId);
    }
    layout.items = navPruneEmptyFolders(layout.items);
    navPersistLayout(store, parentKey, layout);
    return mapIds.length;
  }

  // 右键删除地图：只从它所在的那个容器里移走，别的文件夹里的同名图保留。
  function navHideMap(parentKey, mapId, folderId = null) {
    if (!parentKey) return false;
    const { store, layout } = navWritableLayout(parentKey);
    if (!layout || !navRemoveMapIn(layout, mapId, folderId || null)) return false;
    // 只有整份列表里已经没有这张图了才记墓碑，避免补全逻辑把它塞回来；
    // 如果它还在别的文件夹里，就不记，别处的卡片照常显示。
    const stillPresent = navLayoutMapIds(layout.items, new Set()).has(String(mapId));
    if (!stillPresent) {
      layout.hidden = Array.isArray(layout.hidden) ? layout.hidden : [];
      if (!layout.hidden.some((id) => String(id) === String(mapId))) layout.hidden.push(String(mapId));
    }
    layout.items = layout.items.length ? navPruneEmptyFolders(layout.items) : layout.items;
    navPersistLayout(store, parentKey, layout);
    return true;
  }

  // 地图和文件夹共用：输入 1..N 立刻挪到该位置。
  function navOrderForm(labelText, currentOrder, total, onApply) {
    const form = document.createElement("form");
    form.className = "location-nav-menu-order";
    const label = document.createElement("label");
    label.textContent = labelText;
    const input = document.createElement("input");
    input.type = "number";
    input.min = "1";
    input.max = String(Math.max(1, total));
    input.step = "1";
    input.value = String(currentOrder);
    input.setAttribute("aria-label", labelText);
    const apply = document.createElement("button");
    apply.type = "submit";
    apply.textContent = state.language === "zh" ? "应用" : "Apply";
    form.append(label, input, apply);
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const nextOrder = Number(input.value);
      closeNavMenu();
      onApply(nextOrder);
    });
    return form;
  }

  function placeNavMenu(x, y) {
    navMenu.hidden = false;
    const rect = navMenu.getBoundingClientRect();
    navMenu.style.left = `${Math.max(8, Math.min(x, window.innerWidth - rect.width - 8))}px`;
    navMenu.style.top = `${Math.max(8, Math.min(y, window.innerHeight - rect.height - 8))}px`;
    window.requestAnimationFrame(() => {
      navMenu.querySelector("input")?.focus();
    });
  }

  function closeNavMenu() {
    if (navMenu) navMenu.hidden = true;
  }

  function ensureNavMenu() {
    if (navMenu) return;
    navMenu = document.createElement("div");
    navMenu.className = "location-nav-menu";
    navMenu.setAttribute("role", "menu");
    navMenu.hidden = true;
    document.body.append(navMenu);
    document.addEventListener("pointerdown", (event) => {
      if (navMenu && !navMenu.hidden && !navMenu.contains(event.target)) closeNavMenu();
    }, true);
    window.addEventListener("blur", closeNavMenu);
  }

  function openNavMapMenu(x, y, mapId, scope) {
    ensureNavMenu();
    navMenu.replaceChildren();
    const parentKey = dom.navList?.dataset.navParentKey || "";
    const layout = navWritableLayout(parentKey).layout;
    let currentOrder = 1;
    let total = 1;
    if (layout) {
      if (scope && scope.folderId) {
        const folder = navFindFolder(layout.items, scope.folderId);
        const maps = folder && Array.isArray(folder.maps) ? folder.maps : [];
        total = Math.max(1, maps.length);
        currentOrder = Math.max(1, maps.findIndex((id) => String(id) === String(mapId)) + 1);
      } else {
        total = Math.max(1, (layout.items || []).length);
        currentOrder = Math.max(1, (layout.items || []).findIndex(
          (item) => item.type === "map" && String(item.mapId) === String(mapId),
        ) + 1);
      }
    }
    navMenu.append(navOrderForm(
      state.language === "zh" ? "地图序号" : "Map order",
      currentOrder,
      total,
      (nextOrder) => {
        if (navSetMapOrder(parentKey, mapId, nextOrder, scope && scope.folderId)) renderNavigationList();
      },
    ));
    // 从文件夹里拆出来：不再依赖拖拽，直接在右键菜单里独立成顶层地图卡。
    if (scope && scope.folderId) {
      const detachBtn = document.createElement("button");
      detachBtn.type = "button";
      detachBtn.textContent = state.language === "zh" ? "独立（移出文件夹）" : "Make independent";
      detachBtn.title = state.language === "zh"
        ? "把这张地图移出文件夹，放回侧栏顶层"
        : "Move this map out of its folder to the sidebar root";
      detachBtn.addEventListener("click", () => {
        closeNavMenu();
        if (navDetachMapToRoot(parentKey, mapId, scope && scope.folderId)) renderNavigationList();
      });
      navMenu.append(detachBtn);
    }
    // 归属任务树：把这张地图挂到任意已有的树（可跨星系、可多选）
    const assignBtn = document.createElement("button");
    assignBtn.type = "button";
    assignBtn.textContent = state.language === "zh" ? "归属任务树…" : "Story trees…";
    assignBtn.title = state.language === "zh"
      ? "把这张地图加入已有任务树，可多选"
      : "Attach this map to existing story trees (multi-select)";
    assignBtn.addEventListener("click", () => {
      closeNavMenu();
      window.KoronusStoryTree?.openAssignPicker?.(mapId, x, y);
    });
    navMenu.append(assignBtn);
    // 删除：直接从当前列表永久移除，不再提供还原入口。
    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "is-danger";
    deleteBtn.textContent = state.language === "zh" ? "永久删除地图" : "Permanently delete map";
    deleteBtn.title = state.language === "zh"
      ? "从当前列表永久删除这张地图，不能恢复"
      : "Permanently remove this map from the list; this cannot be undone";
    deleteBtn.addEventListener("click", () => {
      closeNavMenu();
      if (navHideMap(parentKey, mapId, scope && scope.folderId)) {
        renderNavigationList();
        showToast(t("navMapHidden").replace("{name}", mapNamePair(findMap(mapId))?.zh || ""));
      }
    });
    navMenu.append(deleteBtn);
    placeNavMenu(x, y);
  }

  // 文件夹右键：和地图完全对称的序号输入 + 解散（地图放回顶层，不丢图）。
  function openNavFolderMenu(x, y, folderId) {
    ensureNavMenu();
    navMenu.replaceChildren();
    const parentKey = dom.navList?.dataset.navParentKey || "";
    const layout = navWritableLayout(parentKey).layout;
    const scope = layout ? navFindFolderScope(layout.items || [], folderId) : null;
    if (!scope) return;
    navMenu.append(navOrderForm(
      state.language === "zh" ? "文件夹序号" : "Folder order",
      scope.index + 1,
      scope.list.length,
      (nextOrder) => {
        if (navSetFolderOrder(parentKey, folderId, nextOrder)) renderNavigationList();
      },
    ));
    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "is-danger";
    deleteBtn.textContent = state.language === "zh" ? "永久删除文件夹及地图" : "Permanently delete folder and maps";
    deleteBtn.title = state.language === "zh"
      ? "连同文件夹里的地图一起永久删除，不能恢复"
      : "Permanently delete the folder and all maps inside; this cannot be undone";
    deleteBtn.addEventListener("click", () => {
      closeNavMenu();
      const count = navDeleteFolder(parentKey, folderId);
      if (count !== null) {
        renderNavigationList();
        showToast(t("navFolderRemoved").replace("{count}", String(count)));
      }
    });
    navMenu.append(deleteBtn);
    placeNavMenu(x, y);
  }

  function bindNavMapContext(element, mapId, scope) {
    element.addEventListener("contextmenu", (event) => {
      event.preventDefault();
      event.stopPropagation();
      openNavMapMenu(event.clientX, event.clientY, mapId, scope || null);
    });
  }

  function bindNavFolderContext(element, folderId) {
    element.addEventListener("contextmenu", (event) => {
      // 卡片里的地图自己已经拦下右键，这里只处理文件夹本身。
      event.preventDefault();
      event.stopPropagation();
      openNavFolderMenu(event.clientX, event.clientY, folderId);
    });
  }

  function navMoveGhost(x, y) {
    if (!navDragState || !navDragState.ghost) return;
    navDragState.ghost.style.left = `${x}px`;
    navDragState.ghost.style.top = `${y}px`;
  }

  function navTopLevelCards() {
    if (!dom.navList) return [];
    return Array.from(dom.navList.children).filter((element) => (
      element.matches?.("[data-nav-map-card], [data-nav-folder-id]")
    ));
  }

  function navItemKeyFromElement(element) {
    if (!element) return "";
    if (element.dataset?.navFolderId) return `folder:${element.dataset.navFolderId}`;
    if (element.dataset?.navMapId) return `map:${element.dataset.navMapId}`;
    return "";
  }

  function navShowPlaceholder(index) {
    if (!dom.navList) return;
    if (!navPlaceholder) {
      navPlaceholder = document.createElement("div");
      navPlaceholder.className = "location-nav-placeholder";
      navPlaceholder.setAttribute("aria-hidden", "true");
      navPlaceholder.textContent = state.language === "zh" ? "松开左键放在这里" : "Release to drop here";
    }
    const cards = navTopLevelCards().filter((element) => !element.classList.contains("is-nav-dragging"));
    const reference = cards[Math.max(0, Math.min(index, cards.length))]
      || dom.navList.querySelector("[data-nav-drop-standalone]")
      || null;
    if (navPlaceholder.nextElementSibling !== reference) {
      dom.navList.insertBefore(navPlaceholder, reference);
    }
  }

  function navHidePlaceholder() {
    if (!navPlaceholder) return;
    navPlaceholder.remove();
    navPlaceholder = null;
  }

  function navTopLevelGapAt(x, y, sourceElement) {
    const list = dom.navList;
    const under = document.elementFromPoint(x, y);
    if (!list || !under || !(under === list || list.contains(under))) return null;
    const underCard = under.closest("[data-nav-map-card], [data-nav-folder-id], [data-nav-map-id]");
    if (underCard && underCard !== sourceElement) return null;
    if (under.closest("[data-nav-drop-standalone]")) return null;
    const rect = list.getBoundingClientRect();
    if (x < rect.left - 8 || x > rect.right + 8) return null;
    const cards = navTopLevelCards()
      .filter((element) => element !== sourceElement && !element.classList.contains("is-nav-dragging"))
      .map((element) => ({ element, rect: element.getBoundingClientRect() }));
    if (!cards.length) return null;
    for (let index = 0; index <= cards.length; index += 1) {
      const previous = index > 0 ? cards[index - 1] : null;
      const next = index < cards.length ? cards[index] : null;
      const top = previous ? previous.rect.bottom : next.rect.top - 16;
      const bottom = next ? next.rect.top : previous.rect.bottom + 16;
      if (y >= top - 5 && y <= bottom + 5) {
        return {
          type: "root",
          index,
          beforeItemKey: next ? navItemKeyFromElement(next.element) : null,
          afterItemKey: previous ? navItemKeyFromElement(previous.element) : null,
          element: list,
        };
      }
    }
    return null;
  }

  function navRootDropAt(x, y, sourceElement) {
    const list = dom.navList;
    if (!list) return null;
    const cards = navTopLevelCards().filter((element) => (
      element !== sourceElement
      && !element.classList.contains("is-nav-dragging")
      && !sourceElement.contains(element)
    ));
    let index = cards.length;
    for (let i = 0; i < cards.length; i += 1) {
      const rect = cards[i].getBoundingClientRect();
      if (y < rect.top + rect.height / 2) {
        index = i;
        break;
      }
    }
    const before = cards[index] || null;
    const after = cards[index - 1] || null;
    return {
      type: "root",
      index,
      beforeItemKey: before ? navItemKeyFromElement(before) : null,
      afterItemKey: after ? navItemKeyFromElement(after) : null,
      element: before || after || list,
    };
  }

  function navFolderDropTargetAt(x, y, sourceElement) {
    const list = dom.navList;
    const under = document.elementFromPoint(x, y);
    if (!list || !under || !list.contains(under)) return null;
    if (under === sourceElement || sourceElement.contains(under)) return null;
    const rect = list.getBoundingClientRect();
    if (x < rect.left - 8 || x > rect.right + 8) return null;

    const underFolder = under.closest("[data-nav-folder-id]");
    let containerFolderId = null;
    let cards = [];
    if (underFolder && underFolder !== sourceElement) {
      const parentElement = underFolder.parentElement;
      if (parentElement && parentElement.classList.contains("location-nav-nested")) {
        const parentFolder = parentElement.closest("[data-nav-folder-id]");
        containerFolderId = parentFolder && parentFolder !== sourceElement
          ? parentFolder.dataset.navFolderId
          : null;
        cards = Array.from(parentElement.children).filter((element) => (
          element.matches?.("[data-nav-folder-id]")
        ));
      } else {
        cards = navTopLevelCards();
      }
    } else {
      cards = navTopLevelCards();
    }

    cards = cards.filter((element) => (
      element !== sourceElement
      && !element.classList.contains("is-nav-dragging")
      && !sourceElement.contains(element)
    ));
    let index = cards.length;
    for (let i = 0; i < cards.length; i += 1) {
      const cardRect = cards[i].getBoundingClientRect();
      if (y < cardRect.top + cardRect.height / 2) {
        index = i;
        break;
      }
    }
    const before = cards[index] || null;
    const after = cards[index - 1] || null;
    return {
      type: "folder-order",
      containerFolderId,
      index,
      beforeItemKey: before ? navItemKeyFromElement(before) : null,
      afterItemKey: after ? navItemKeyFromElement(after) : null,
      element: before || after || list,
    };
  }

  function navDropTargetAt(x, y, sourceElement) {
    if (sourceElement?.dataset?.navFolderId && !sourceElement.dataset.navMapId) {
      return navFolderDropTargetAt(x, y, sourceElement);
    }
    const under = document.elementFromPoint(x, y);
    if (!under) return null;
    const underCard = under.closest("[data-nav-map-card], [data-nav-folder-id], [data-nav-map-id]");
    if (underCard === sourceElement) return null;
    const sourceFolder = sourceElement.closest?.("[data-nav-folder-id]") || null;
    if (sourceFolder) {
      const rect = sourceFolder.getBoundingClientRect();
      const outsideSourceFolder = x < rect.left || x > rect.right || y < rect.top || y > rect.bottom;
      const underFolder = under.closest("[data-nav-folder-id]");
      // Dragging a tile out of its folder gives it back to the sidebar as a
      // normal top-level card. Dropping over another folder still moves it there.
      if (outsideSourceFolder && (!underFolder || underFolder === sourceFolder)) {
        return navRootDropAt(x, y, sourceElement);
      }
      // A single-map folder can be almost entirely covered by its tile. Dropping
      // on its header/blank area is an eject gesture; dropping on another tile
      // remains an internal reorder.
      if (underFolder === sourceFolder && !under.closest("[data-nav-map-id]")) {
        return navRootDropAt(x, y, sourceElement);
      }
    }
    if (!underCard) {
      const gap = navTopLevelGapAt(x, y, sourceElement);
      if (gap) return gap;
    }
    const tile = under.closest("[data-nav-map-id]");
    if (tile && tile !== sourceElement) {
      const folder = tile.closest("[data-nav-folder-id]");
      return {
        type: "map",
        group: true,
        folderId: folder ? folder.dataset.navFolderId : undefined,
        beforeMapId: tile.dataset.navMapId,
        element: tile,
      };
    }
    const folder = under.closest("[data-nav-folder-id]");
    if (folder) return { type: "folder", folderId: folder.dataset.navFolderId, element: folder };
    const card = under.closest("[data-nav-map-card]");
    if (card && card !== sourceElement) {
      return { type: "map", group: true, beforeMapId: card.dataset.navMapId, element: card };
    }
    const standalone = under.closest("[data-nav-drop-standalone]");
    if (standalone) return { type: "root", element: standalone };
    const root = under.closest("#locationNavList");
    if (root) return { type: "root", element: root };
    return null;
  }

  function navUpdateDrop(x, y, sourceElement) {
    if (!navDragState) return;
    document.querySelectorAll(".is-nav-drop").forEach((node) => node.classList.remove("is-nav-drop"));
    navHidePlaceholder();
    const drop = navDropTargetAt(x, y, sourceElement);
    navDragState.drop = drop;
    if (drop && drop.element) drop.element.classList.add("is-nav-drop");
    if (drop && drop.type === "root") {
      navShowPlaceholder(Number.isInteger(drop.index) ? drop.index : navTopLevelCards().length);
    }
  }

  function navStartDrag(element, itemId, pointerEvent, kind = "map") {
    const rect = element.getBoundingClientRect();
    const ghost = element.cloneNode(true);
    ghost.classList.add("location-nav-drag-ghost");
    ghost.style.width = `${rect.width}px`;
    ghost.style.height = `${rect.height}px`;
    navDragState = {
      kind,
      mapId: kind === "map" ? itemId : null,
      folderId: kind === "folder" ? itemId : null,
      sourceFolderId: kind === "map"
        ? (element.closest?.("[data-nav-folder-id]")?.dataset.navFolderId || null)
        : null,
      pointerId: pointerEvent.pointerId,
      source: element,
      ghost,
      drop: null,
      moved: false,
    };
    element.classList.add("is-nav-dragging");
    document.body.classList.add("nav-drag-active");
    document.body.append(ghost);
    navSuppressClickUntil = Date.now() + 700;
    navMoveGhost(pointerEvent.clientX, pointerEvent.clientY);
  }

  function navFinishDrag(commit = true) {
    const drag = navDragState;
    navDragState = null;
    navHidePlaceholder();
    document.querySelectorAll(".is-nav-drop").forEach((node) => node.classList.remove("is-nav-drop"));
    document.body.classList.remove("nav-drag-active");
    if (drag) {
      drag.source.classList.remove("is-nav-dragging");
      drag.ghost.remove();
      const parentKey = dom.navList?.dataset.navParentKey || "";
      const committed = commit && drag.drop && drag.moved && (
        drag.kind === "folder"
          ? navMoveFolder(parentKey, drag.folderId, drag.drop)
          : navMoveMap(parentKey, drag.mapId, drag.drop, drag.sourceFolderId)
      );
      if (committed) renderNavigationList();
    }
    navSuppressClickUntil = Date.now() + 700;
  }

  function attachNavDrag(element, itemId, kind = "map") {
    let startX = 0;
    let startY = 0;
    let active = false;
    let pointerDown = false;
    let pointerId = null;
    element.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      // A folder card contains map tiles and nested folders; only the folder
      // card itself (heading/background) starts a folder drag.
      if (element.dataset.navFolderId
        && event.target.closest?.("[data-nav-map-id], [data-nav-folder-id]") !== element) return;
      startX = event.clientX;
      startY = event.clientY;
      pointerId = event.pointerId;
      active = false;
      pointerDown = true;
      try {
        element.setPointerCapture(pointerId);
      } catch {
        // pointer capture is an enhancement
      }
    });
    element.addEventListener("pointermove", (event) => {
      if (!pointerDown || !pointerId || event.pointerId !== pointerId) return;
      if (!active) {
        // No long-press timer: a normal click stays a click, while an actual
        // drag starts as soon as the pointer moves past the small threshold.
        if (Math.hypot(event.clientX - startX, event.clientY - startY) < NAV_DRAG_THRESHOLD_PX) return;
        active = true;
        navStartDrag(element, itemId, event, kind);
        if (navDragState) navDragState.moved = true;
      }
      event.preventDefault();
      navMoveGhost(event.clientX, event.clientY);
      navUpdateDrop(event.clientX, event.clientY, element);
    });
    const finish = (event) => {
      if (active) {
        const release = event.type === "pointerup" && (event.button === 0 || event.button === undefined);
        navFinishDrag(release);
      }
      active = false;
      pointerDown = false;
      pointerId = null;
    };
    element.addEventListener("pointerup", finish);
    element.addEventListener("pointercancel", finish);
    element.addEventListener("lostpointercapture", finish);
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navDragState) {
      event.preventDefault();
      navFinishDrag(false);
    } else if (event.key === "Escape" && navMenu && !navMenu.hidden) {
      closeNavMenu();
    }
  });

  document.addEventListener("click", (event) => {
    const target = event.target && typeof event.target.closest === "function" ? event.target : null;
    if (Date.now() < navSuppressClickUntil
      && (!target || !target.isConnected || target.closest("#locationNavList"))) {
      event.preventDefault();
      event.stopPropagation();
    }
  }, true);

  function renderNavMapCard(map, index) {
    const card = makeElement("button", "location-cache-card location-nav-card location-nav-map-card");
    card.type = "button";
    card.dataset.navMapId = map.id;
    card.dataset.navMapCard = "1";
    const heading = makeElement("span", "location-cache-heading");
    heading.append(makeElement("span", "location-cache-number", String(index + 1).padStart(2, "0")));
    const name = variantName(map);
    heading.append(makeElement("span", "", name, `map:${map.id}:name`, name));
    card.append(heading);
    const note = navNoteText({ map });
    if (note) card.append(makeElement("span", "location-item-note", note));
    card.addEventListener("click", () => open({ kind: "map", id: map.id }));
    attachNavDrag(card, map.id);
    bindNavMapContext(card, map.id);
    return card;
  }

  function renderNavMapTile(map, index, folderId) {
    const tile = makeElement("button", "location-nav-tile");
    tile.type = "button";
    tile.dataset.navMapId = map.id;
    tile.append(makeElement(
      "span",
      "location-nav-tile-number",
      String(index + 1).padStart(2, "0"),
    ));
    const thumb = makeElement("img", "location-nav-thumb");
    thumb.src = map.image || "";
    thumb.alt = "";
    thumb.loading = "lazy";
    thumb.decoding = "async";
    tile.append(thumb);
    const customMapName = window.KoronusText?.label(`map:${map.id}:name`, state.language, "") || "";
    if (customMapName) {
      tile.append(makeElement("span", "location-nav-caption", customMapName, `map:${map.id}:name`, customMapName));
    } else {
      const caption = variantName(map);
      tile.append(makeElement("span", "location-nav-caption", caption, `map:${map.id}:name`, caption));
    }
    tile.title = variantName(map);
    tile.addEventListener("click", (event) => {
      event.stopPropagation();
      open({ kind: "map", id: map.id });
    });
    attachNavDrag(tile, map.id);
    bindNavMapContext(tile, map.id, { folderId });
    return tile;
  }

  function renderNavFolder(folder, index, nested, parentKey) {
    const card = makeElement("div", "location-cache-card location-nav-card location-nav-folder");
    card.dataset.navFolderId = folder.id;
    if (nested) card.classList.add("is-nested");
    const heading = makeElement("span", "location-cache-heading");
    if (!nested) {
      heading.append(makeElement("span", "location-cache-number", String(index + 1).padStart(2, "0")));
    }
    const fallback = localized(folder.name) || t("unknownName");
    const nameKey = folder.nameKey || `nav-folder:${parentKey}:${folder.id}:name`;
    const name = window.KoronusText?.label(nameKey, state.language, fallback) || fallback;
    heading.append(makeElement("span", "location-nav-folder-name", name, nameKey, name));
    const maps = (Array.isArray(folder.maps) ? folder.maps : []).map((mapId) => findMap(mapId)).filter(Boolean);
    const children = Array.isArray(folder.children) ? folder.children : [];
    card.append(heading);
    if (maps.length) {
      const grid = makeElement("span", "location-nav-grid");
      maps.forEach((map, mapIndex) => grid.append(renderNavMapTile(map, mapIndex, folder.id)));
      card.append(grid);
    }
    if (children.length) {
      const nestedBox = makeElement("span", "location-nav-nested");
      children.forEach((child, childIndex) => {
        nestedBox.append(renderNavFolder(child, childIndex, true, parentKey));
      });
      card.append(nestedBox);
    }
    if (!maps.length && !children.length) {
      card.append(makeElement("span", "location-nav-empty", state.language === "zh" ? "空文件夹" : "Empty folder"));
    }
    attachNavDrag(card, folder.id, "folder");
    bindNavFolderContext(card, folder.id);
    return card;
  }

  function navItemsContainMap(items, mapId) {
    const wanted = String(mapId);
    return (items || []).some((item) => {
      if (!item) return false;
      if (item.map && String(item.map.id) === wanted) return true;
      if (Array.isArray(item.mapIds) && item.mapIds.some((id) => String(id) === wanted)) return true;
      // 布局里的文件夹也装地图（folder.maps / children）。少了这一层，点开
      // 文件夹里的图时会被判成“不在当前列表”，父键被重新推断，侧栏于是换
      // 成另一份（原生）布局——看上去就是顺序和文件夹被还原了。
      if (Array.isArray(item.maps) && item.maps.some((id) => String(id) === wanted)) return true;
      if (Array.isArray(item.children) && navItemsContainMap(item.children, wanted)) return true;
      if (item.sublocation && sublocationTreeMapIds(item.sublocation).has(wanted)) return true;
      return false;
    });
  }

  // system:X 与 story:X 是同一个星系/故事的两份列表，footfall:N 归一到一个星系。
  // 点开地图时只要落在同一个父级上，就沿用当前列表，不要重新推断父键。
  function navBaseParentKey(key) {
    const text = String(key || "");
    if (!text) return "";
    if (text.startsWith("footfall:")) return "furibundus";
    const parts = text.split(":");
    if (parts.length >= 2 && (parts[0] === "system" || parts[0] === "story")) {
      return parts.slice(1).join(":");
    }
    return text;
  }

  function navSameParentScope(left, right) {
    if (!left || !right) return false;
    if (left === right) return true;
    const a = navBaseParentKey(left);
    const b = navBaseParentKey(right);
    return Boolean(a) && a === b;
  }

  function navItemsMapIds(items, out = new Set()) {
    for (const item of items || []) {
      if (!item) continue;
      if (item.map && item.map.id) out.add(String(item.map.id));
      if (Array.isArray(item.mapIds)) item.mapIds.forEach((id) => out.add(String(id)));
      if (item.sublocation) sublocationTreeMapIds(item.sublocation).forEach((id) => out.add(id));
    }
    return out;
  }

  // 父键没有本地布局时的兜底：同一父级的另一份列表（system:X ↔ story:X、
  // 章节之间）如果覆盖了当前列表大部分地图，就沿用它，避免退回原生顺序。
  function navSiblingLayout(store, parentKey, items) {
    const wanted = navItemsMapIds(items);
    if (!wanted.size) return null;
    const base = navBaseParentKey(parentKey);
    const candidates = [];
    for (const [key, layout] of Object.entries((store && store.parents) || {})) {
      if (key === parentKey || !layout || !Array.isArray(layout.items)) continue;
      if (navBaseParentKey(key) !== base) continue;
      const ids = navLayoutMapIds(layout.items, new Set());
      let shared = 0;
      for (const id of wanted) if (ids.has(id)) shared += 1;
      if (shared * 2 >= wanted.size) candidates.push({ layout, shared });
    }
    if (!candidates.length) return null;
    candidates.sort((a, b) => b.shared - a.shared);
    return navClone(candidates[0].layout);
  }

  function renderNavigationList() {
    if (!dom || !dom.navList) return;
    // 正在列表里原地改名时不要重建列表：元素被换掉，光标就丢了
    const focused = document.activeElement;
    if (focused && focused.isContentEditable && dom.navList.contains(focused)) return;
    const current = state.current;
    const entry = current && current.entry;
    let items = [];
    let footfallChapter = null;
    let parentKey = "";
    const savedScope = state.navScope;
    // 点开地图时沿用“看的是哪份列表”，判定要比“这张图在当前列表里”更宽：
    // 同一父级（system:X / story:X / 同一章节）就算换了图也保持原列表，
    // 否则会重新推断父键、落到另一份没被编辑过的布局上，看起来像被还原。
    const keepScope = Boolean(
      current && current.kind === "map" && entry && savedScope
      && (
        navItemsContainMap(savedScope.items, current.id)
        || navSameParentScope(savedScope.parentKey, navParentKey(current, entry))
      )
    );
    if (keepScope) {
      // 点进地图时沿用“从哪个列表进来的”，不要重新推断父星系/章节。
      // 否则换一张图就可能切到另一个 parentKey，看起来像布局被还原。
      items = savedScope.items;
      footfallChapter = savedScope.footfallChapter || null;
      parentKey = savedScope.parentKey || "";
      if (footfallChapter) state.footfallChapter = footfallChapter;
    } else {
      if (current && current.kind === "map" && entry) {
        const inferred = footfallChapterForMap(entry);
        if (inferred) {
          state.footfallChapter = inferred;
          footfallChapter = inferred;
        }
      }
      if (current && current.kind === "sublocation") {
        // 子地点视图沿用父星系/故事的完整列表，侧栏才会保留用户排好的文件夹，
        // 而不是只剩这一块的原生平铺（那看起来就像布局被还原）。
        const ctx = current.context;
        const parent = ctx ? findEntry(ctx.parentKind, ctx.parentId) : null;
        if (parent) items = systemMapItems(parent, ctx.parentKind, ctx.parentId);
        if (!items.length) {
          items = (entry && Array.isArray(entry.mapIds) ? entry.mapIds : []).map((mapId) => ({ mapId, map: findMap(mapId) })).filter((item) => item.map);
        }
      } else if (current && current.kind === "system") {
        if (current.id === "furibundus") {
          // Never show both chapter sets at once. Until the player picks a
          // chapter, the system view defaults to chapter 2.
          footfallChapter = state.footfallChapter || "2";
          state.footfallChapter = footfallChapter;
          items = footfallChapterItems(footfallChapter);
        } else {
          items = systemMapItems(entry, "system", current.id);
        }
      } else if (current && current.kind === "story") {
        items = systemMapItems(entry, "story", current.id);
      } else if (current && current.kind === "map" && entry) {
        const parentStory = storyOfMap(entry);
        const parent = parentStory || parentSystem();
        if (parent && parent.id === "furibundus" && footfallChapter) {
          items = footfallChapterItems(footfallChapter);
        } else if (parent) {
          items = systemMapItems(parent, parentStory ? "story" : "system", parent.id);
        }
      }
      parentKey = footfallChapter ? `footfall:${footfallChapter}` : navParentKey(current, entry);
      if (current && parentKey) {
        state.navScope = { parentKey, items, footfallChapter };
      }
    }
    let layout = null;
    if (footfallChapter) {
      // Keep the chapter-scoped flat list yet allow user grouping/reordering.
      // Stored layouts may contain the other chapter's maps from older builds;
      // filter them out instead of dropping the layout entirely.
      layout = navLayoutFor(parentKey, items);
      const allowed = new Set(
        items.filter((item) => item && item.map).map((item) => String(item.map.id)),
      );
      if (navFilterLayoutToMapIds(layout, allowed)) {
        navPersistLayout(readNavLayoutStore(), parentKey, layout);
      }
    } else if (parentKey) {
      layout = navLayoutFor(parentKey, items);
    }
    dom.navList.replaceChildren();
    if (!layout || !layout.items.length) {
      dom.navList.hidden = true;
      syncSidebarSplit();
      return;
    }
    dom.navList.hidden = false;
    dom.navList.dataset.navParentKey = parentKey;
    layout.items.forEach((item, index) => {
      if (item.type === "folder") {
        dom.navList.append(renderNavFolder(item, index, false, parentKey));
      } else if (item.type === "map") {
        const map = findMap(item.mapId);
        if (!map) return;
        const card = renderNavMapCard(map, index);
        if (current && current.kind === "map" && String(map.id) === String(current.id)) {
          card.classList.add("active");
        }
        dom.navList.append(card);
      }
    });
    const dropZone = makeElement(
      "div",
      "location-nav-dropzone",
      state.language === "zh" ? "拖到这里：移出文件夹 / 放到独立位置" : "Drop here: move out / make standalone",
    );
    dropZone.dataset.navDropStandalone = "1";
    dom.navList.append(dropZone);
    if (navSourceNeedsBinding()) {
      dom.navList.append(navSourceButton());
    }
    syncSidebarSplit();
  }



  // ---- 点位列表 / 地图列表分隔线：拖动调整两边高度比例 --------------------
  const SIDEBAR_SPLIT_KEY = "koronus.location-sidebar-split-v1";

  function readSplitRatio() {
    const raw = localStorage.getItem(SIDEBAR_SPLIT_KEY);
    if (raw === null || raw === "") return 0.5;
    const value = Number(raw);
    return Number.isFinite(value) && value >= 0 && value <= 1 ? value : 0.5;
  }

  function applySplitRatio(ratio) {
    if (!dom || !dom.cachePane || !dom.navList) return;
    const value = Number(ratio);
    // 上半区包含搜索框和战利品列表：比例为 0 时整块收起，地图列表顶部可贴到搜索框原位置；
    // 比例为 1 时地图列表收起，战利品列表一直延伸到底部。
    const clamped = Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0.5;
    state.splitRatio = clamped;
    dom.cachePane.style.flexGrow = String(clamped);
    dom.navList.style.flexGrow = String(1 - clamped);
  }

  // 只有「点位」和「地图列表」同时存在时才需要这条线
  function syncSidebarSplit() {
    if (!dom || !dom.split) return;
    const both = Boolean(dom.cachePane && dom.navList && !dom.cachePane.hidden && !dom.navList.hidden);
    dom.split.hidden = !both;
    if (!both) {
      // 只有一张列表时把比例让位，避免列表没占满侧栏
      if (dom.cachePane) dom.cachePane.style.flexGrow = "";
      if (dom.navList) dom.navList.style.flexGrow = "";
      return;
    }
    applySplitRatio(state.splitRatio);
  }

  function initSidebarSplit() {
    if (!dom || !dom.split || !dom.cachePane || !dom.navList || dom.split.dataset.ready === "1") return;
    dom.split.dataset.ready = "1";
    state.splitRatio = readSplitRatio();
    let span = null;
    const finish = () => {
      if (span === null) return;
      span = null;
      dom.split.classList.remove("is-dragging");
      localStorage.setItem(SIDEBAR_SPLIT_KEY, String(state.splitRatio));
    };
    dom.split.addEventListener("pointerdown", (event) => {
      const top = dom.cachePane.getBoundingClientRect().top;
      const bottom = dom.navList.getBoundingClientRect().bottom;
      if (bottom - top < 80) return;
      span = { top, size: bottom - top };
      dom.split.classList.add("is-dragging");
      dom.split.setPointerCapture?.(event.pointerId);
      event.preventDefault();
    });
    dom.split.addEventListener("pointermove", (event) => {
      if (!span) return;
      applySplitRatio((event.clientY - span.top) / span.size);
    });
    dom.split.addEventListener("pointerup", finish);
    dom.split.addEventListener("pointercancel", finish);
    dom.split.addEventListener("lostpointercapture", finish);
    dom.split.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
      event.preventDefault();
      applySplitRatio(state.splitRatio + (event.key === "ArrowUp" ? -0.05 : 0.05));
      localStorage.setItem(SIDEBAR_SPLIT_KEY, String(state.splitRatio));
    });
  }

  // 莱卡德的地图在数据里大多只挂了 parentLocationId: "rykad"（指向同 id 的
  // 剧情记录），而不是 parentSystemId。剧情记录没有星系视图的星球落点数据，
  // 从地图返回后会落在 story:rykad，星球既不能展示系统详情也无法双击进入。
  // 反向查系统节点的 landing：只要这张图挂在莱卡德星系的某个天体下，就回星系。
  function landingSystemForMap(mapId) {
    const data = dataset();
    if (!data || !Array.isArray(data.systems)) return null;
    const key = String(mapId || "");
    for (const system of data.systems) {
      if (!system || system.id !== "rykad") continue;
      for (const node of nodesOf(system)) {
        const landings = Array.isArray(node.landings) ? node.landings : [];
        if (landings.some((landing) => landing && String(landing.mapId || landing.id || "") === key)) return system;
      }
    }
    return null;
  }

  function backTarget() {
    const current = state.current;
    if (!current) return null;
    if (current.kind === "sublocation" && current.context) {
      return { kind: current.context.parentKind, id: current.context.parentId, nodeId: current.context.nodeId || undefined };
    }
    if (current.kind === "map" && current.entry) {
      const landingSystem = landingSystemForMap(current.entry.id)
        || (current.entry.parentLocationId === "rykad" ? findEntry("system", "rykad") : null);
      if (landingSystem) return { kind: "system", id: landingSystem.id };
      // Interior maps go back to the parent location directly: the
      // sublocation overview list is no longer a navigation layer, so the
      // back arrow must never land on it.
      if (current.entry.parentLocationId) {
        // 独立入口（虚空之影）的父级本身就是一张首页地图：再往上没有星系，
        // 回退就到同章节的首页；已经站在首页上时回退=退出星域。
        const parentStory = findStory(current.entry.parentLocationId);
        const hubId = parentStory && parentStory.directMap ? parentStory.mapId : "";
        if (hubId) {
          const hub = /-ch4$/.test(String(current.entry.id))
            ? (findMap(`${hubId}-ch4`) || findMap(hubId))
            : findMap(hubId);
          if (!hub || hub.id === current.entry.id) return null;
          return { kind: "map", id: hub.id };
        }
        // 入口会被 openNow 重定向到另一张图（虚空舰 → 常驻舰桥）。回退到入口
        // 等于回到当前这张图，是死循环；这种情况直接放行给 close()，回大地图。
        const entry = current.entry.parentLocationId;
        const redirect = entryRedirectMap("story", entry) || entryRedirectMap("system", entry);
        if (redirect && redirect === current.entry.id) return null;
        return { kind: "story", id: entry };
      }
      if (current.entry.parentSystemId) return { kind: "system", id: current.entry.parentSystemId };
      const system = parentSystem();
      if (system) return { kind: "system", id: system.id };
    }
    return null;
  }

  function renderHeader() {
    if (!dom) return;
    const current = state.current;
    const entry = current && current.entry;
    const isSystem = current && current.kind === "system";
    const isSublocation = current && current.kind === "sublocation";
    if (dom.title && !dom.title.isContentEditable) {
      const chapterMap = current.kind === "map" && Boolean(entry?.chapterNote);
      const title = entry
        ? (current.kind === "map" ? (chapterMap ? localized(entry.name) : variantName(entry)) : entityName(entry, "unknownName"))
        : t("noEntry");
      dom.title.textContent = title;
      const chapterTitle = current.kind === "map" && entry?.entryLabel
        && localized(entry.entryLabel) !== localized(entry.name);
      dom.title.classList.toggle("is-chapter-title", Boolean(chapterTitle) && !chapterMap);
      if (entry) window.KoronusText?.mark(dom.title, entityTextKey(entry), title);
      else delete dom.title.dataset.textKey;
    }
    // 地图名右侧的可输入备注框：按当前地图恢复，切图不串字
    if (dom.titleNote) {
      const noteCurrent = current && current.id != null
        ? `${current.kind}:${current.id}` : "";
      const sameField = dom.titleNote.dataset.noteKey === noteCurrent;
      // 用户正在输入时不要重写 value，否则浏览器会把光标重置到末尾。
      if (!sameField || document.activeElement !== dom.titleNote) {
        const noteValue = noteCurrent ? getTitleNote(noteCurrent) : "";
        if (dom.titleNote.value !== noteValue) dom.titleNote.value = noteValue;
      }
      dom.titleNote.dataset.noteKey = noteCurrent;
    }
    const nodes = nodesOf(entry);
    const isStory = Boolean(current && (current.kind === "story" || (entry && (entry.category === "story" || nodes.some((node) => node.type === "point")))));
    if (dom.eyebrow) {
      const parentName = entry && entry.parentLocationId ? storyParentName(entry) : "";
      const originName = current.kind === "map" ? mapOriginLabel(entry) : "";
      const eyebrow = isSublocation ? t("sublocationEyebrow")
        : originName || parentName
        || (current.kind === "story" ? (storyParentName(entry) || entityName(entry, "unknownName"))
          : isSystem ? t("systemEyebrow") : t("mapEyebrow"));
      const chapterNote = current.kind === "map" && entry?.chapterNote ? localized(entry.chapterNote) : "";
      // 章节备注本身已经写了星系/星球时，不再把来源重复拼在它前面。
      const compact = (value) => String(value || "").replace(/[\s·\-—–]/g, "");
      const noteHasOrigin = Boolean(originName && chapterNote && compact(chapterNote).includes(compact(originName)));
      const eyebrowText = chapterNote
        ? (noteHasOrigin ? chapterNote : `${eyebrow} · ${chapterNote}`)
        : eyebrow;
      dom.eyebrow.textContent = eyebrowText;
    }
    if (dom.meta) {
      if (!entry || isSublocation) {
        dom.meta.textContent = "";
      } else if (isSystem) {
        // 星系内地图不再显示「N 颗星球 · M 个可降落地点」统计文本
        dom.meta.textContent = "";
      } else if (current.kind === "map") {
        // 地图标题下只保留章节备注；「N 个储藏点 · M 个隐藏警觉点」这类统计已移除。
        const chapterNote = entry?.chapterNote ? localized(entry.chapterNote) : "";
        dom.meta.textContent = chapterNote && chapterNote !== dom.eyebrow.textContent ? chapterNote : "";
      } else if (isStory) {
        const points = nodes.filter((node) => node.type === "point").length;
        dom.meta.textContent = points ? format("pointMeta", { points }) : "";
      } else {
        dom.meta.textContent = "";
      }
    }
    if (dom.back) {
      const target = backTarget();
      const backLabel = RETURN_URL ? t("backAchievement")
        : !target ? t("backSector")
        : target.kind === "sublocation" ? t("backSublocation")
          : target.kind === "system" ? t("backSystem")
            : t("backParent");
      if (dom.backLabel) dom.backLabel.textContent = `← ${backLabel}`;
      dom.back.setAttribute("aria-label", backLabel);
    }
    if (dom.hint) dom.hint.textContent = t(isStory ? "hintStory" : isSystem ? "hintSystem" : "hintMap");
    if (dom.canvas) {
      dom.canvas.setAttribute("aria-label", t(isSystem ? "canvasSystem" : "canvasMap"));
      dom.canvas.setAttribute("aria-describedby", "locationHint");
    }
    if (dom.search) dom.search.placeholder = t("searchCache");
    if (dom.kinds) dom.kinds.setAttribute("aria-label", t("filterKinds"));
    if (dom.loadingEyebrow) dom.loadingEyebrow.textContent = t("loadingEyebrow");
    if (dom.sidebar) dom.sidebar.setAttribute("aria-label", t("ariaSidebar"));
    if (dom.languageControl) dom.languageControl.setAttribute("aria-label", t("displayLanguage"));
    if (dom.zoomToolbar) dom.zoomToolbar.setAttribute("aria-label", t("zoomControls"));
    if (dom.kinds) {
      Array.from(dom.kinds.querySelectorAll("input[type=checkbox]")).forEach((box) => {
        box.checked = state.kinds[box.value] !== false;
      });
    }
    syncBanterCompanionFilter(entry);
    updateFavoriteButton(dom.favoriteMap, currentMapKey(), true);
    if (dom.markerToggle) {
      const markerActive = Boolean(window.KoronusAnnotations?.isMode("marker"));
      dom.markerToggle.classList.toggle("active", markerActive);
      dom.markerToggle.setAttribute("aria-pressed", String(markerActive));
      dom.markerToggle.title = t("markerMode");
      dom.markerToggle.setAttribute("aria-label", t("markerMode"));
      dom.markerToggle.hidden = Boolean(dom.canvas?.hidden);
    }
    syncEnemyDifficultyControl();
    const isDlc4System = Boolean(isSystem && current.id === "dlc4");
    if (dom.filterAnchor) {
      dom.filterAnchor.hidden = !isDlc4System;
      if (dom.filterToggle) {
        dom.filterToggle.title = t("filterLabel");
        dom.filterToggle.setAttribute("aria-label", t("filterLabel"));
      }
      if (dom.filterLabel) dom.filterLabel.textContent = t("filterLabel");
      if (!isDlc4System) setLocationFilterPopover(false);
    }
    if (dom.storyLayer) {
      const storyOn = Boolean(state.storyLayer);
      dom.storyLayer.hidden = !dlc4StoryVisible(state.current && state.current.entry);
      dom.storyLayer.classList.toggle("active", storyOn);
      dom.storyLayer.setAttribute("aria-pressed", String(storyOn));
      dom.storyLayer.title = t("storyLayer");
      dom.storyLayer.setAttribute("aria-label", t("storyLayer"));
      if (dom.storyLayerLabel) dom.storyLayerLabel.textContent = t("storyLayer");
    }
    if (dom.editText) {
      const active = dom.editText.getAttribute("aria-pressed") === "true";
      dom.editText.title = t(active ? "editingText" : "editText");
      dom.editText.setAttribute("aria-label", dom.editText.title);
    }
    renderCacheList();
    renderNavigationList();
    if (dom.view) {
      dom.view.lang = state.bilingual || state.language === "zh" ? "zh-CN" : "en";
      dom.view.setAttribute("aria-label", t("ariaView"));
    }
    updateControls();
  }

  function syncLocationFilterChecks() {
    if (!dom || !dom.filterPopover) return;
    dom.filterPopover.querySelectorAll("input[type=checkbox]").forEach((box) => {
      const key = box.dataset.locationFilter;
      box.checked = Boolean(key && (state.dlc4Filters || new Set()).has(key));
    });
  }

  function positionLocationFilterPopover() {
    if (!dom || !dom.filterPopover || !dom.filterToggle || dom.filterPopover.hidden) return;
    const button = dom.filterToggle.getBoundingClientRect();
    const width = dom.filterPopover.offsetWidth;
    const height = dom.filterPopover.offsetHeight;
    let left = button.left;
    left = Math.max(8, Math.min(left, window.innerWidth - width - 8));
    // 筛选键已挪到左上角标题区：按钮在窗口上半部时向下弹出，避免盖住标题。
    let top = button.top < window.innerHeight / 2 ? button.bottom + 8 : button.top - height - 8;
    if (top + height > window.innerHeight - 8) top = button.top - height - 8;
    if (top < 8) top = button.bottom + 8;
    dom.filterPopover.style.left = `${Math.round(left)}px`;
    dom.filterPopover.style.top = `${Math.round(top)}px`;
  }

  function setLocationFilterPopover(open) {
    if (!dom || !dom.filterToggle || !dom.filterPopover) return;
    if (open && dom.filterAnchor?.hidden) open = false;
    dom.filterPopover.hidden = !open;
    dom.filterToggle.classList.toggle("active", open);
    dom.filterToggle.setAttribute("aria-expanded", String(open));
    if (open) {
      syncLocationFilterChecks();
      positionLocationFilterPopover();
    }
  }

  function setDlc4Filter(key, checked) {
    if (!key) return;
    if (!state.dlc4Filters) state.dlc4Filters = new Set();
    if (checked) state.dlc4Filters.add(key);
    else state.dlc4Filters.delete(key);
    if (state.selected && state.current && state.current.id === "dlc4" && !dlc4NodePassesFilter(state.selected)) {
      closeDetail();
    }
    requestDraw();
  }

  function setLoading(visible, messageKey) {
    if (!dom || !dom.loading) return;
    dom.loading.hidden = !visible;
    if (dom.loadingTitle && messageKey) dom.loadingTitle.textContent = t(messageKey);
  }

  function loadMapImage(entry) {
    const token = ++state.loadToken;
    state.image = null;
    state.imageReady = false;
    state.errorKey = null;
    if (!entry || typeof entry.image !== "string" || !entry.image.trim()) {
      state.errorKey = "missingImage";
      setLoading(false);
      requestDraw();
      return;
    }
    setLoading(true, "loading");
    const image = new Image();
    image.decoding = "async";
    let retried = false;
    image.onload = () => {
      if (token !== state.loadToken || !state.open) return;
      if (!image.naturalWidth || !image.naturalHeight) {
        state.errorKey = "loadError";
        setLoading(false);
        requestDraw();
        return;
      }
      state.image = image;
      state.imageReady = true;
      state.errorKey = null;
      setGeometry(entry);
      if (!state.hasInteracted) fitView();
      setLoading(false);
      requestDraw();
    };
    image.onerror = () => {
      if (token !== state.loadToken || !state.open) return;
      // 本地预览服务偶尔会把上一请求的 POST body 留在 keep-alive 连接里，
      // 导致紧随其后的贴图请求被拼成非法 method 并返回 501。换一个 URL
      // 重试一次；新连接通常就恢复正常，避免整张地图直接空白。
      if (!retried && !/^(data|blob):/i.test(entry.image)) {
        retried = true;
        image.src = `${entry.image}${entry.image.includes("?") ? "&" : "?"}retry=${Date.now()}`;
        return;
      }
      state.errorKey = "loadError";
      setLoading(false);
      requestDraw();
    };
    // 贴图 URL 原样使用；页面逻辑资源由 index.html 的版本参数负责刷新。
    image.src = entry.image;
    if (image.complete && image.naturalWidth) window.requestAnimationFrame(() => image.onload());
  }

  function writeHash(kind, id) {
    const hash = `#location=${kind}:${encodeURIComponent(String(id))}`;
    try {
      history.replaceState(history.state, "", `${location.pathname}${location.search}${hash}`);
    } catch {
      // The map remains usable when a browser disallows History API updates.
    }
  }

  function clearHash() {
    if (!location.hash.startsWith("#location=")) return;
    try {
      history.replaceState(history.state, "", `${location.pathname}${location.search}`);
    } catch {
      // Closing the view does not depend on changing the URL.
    }
  }

  function inFootfallView() {
    const current = state.current;
    if (!current) return false;
    if (current.kind === "system") return current.id === "furibundus";
    return current.kind === "map" && current.entry
      ? Boolean(footfallChapterForMap(current.entry))
      : false;
  }

  // 换图时旧图层不能跟着漂过去：地点详情、敌人/房门气泡、装备卡、
  // 标识编辑框和右键菜单都属于上一张图，切换前统一收掉。
  function closeMapFloatingLayers() {
    window.KoronusAchievementTrophies?.close?.();
    state.hoveredTrophy = null;
    state.selectedTrophyNum = null;
    state.trophyDrag = null;
    const annotationPopover = document.getElementById("koronusAnnotationPopover");
    if (annotationPopover && !annotationPopover.hidden) window.KoronusAnnotations?.close?.();
    const textPopover = document.getElementById("textEditorPopover");
    if (textPopover && !textPopover.hidden) window.KoronusText?.close?.();
    closeEquipment();
    closeMapContextMenu();
    closeMapChoices();
    closeDoorPopover();
    closeDetail();
    if (dom && dom.hoverNote) dom.hoverNote.hidden = true;
    hideGlossTip();
    hideItemTooltip();
  }

  function openNow(detail) {
    if (!dom || !detail || !["system", "map", "story", "sublocation"].includes(detail.kind)) return false;
    if (detail.language === "zh" || detail.language === "en") state.language = detail.language;
    if (typeof detail.bilingual === "boolean") state.bilingual = detail.bilingual;
    const kind = detail.kind;
    let id = String(detail.id);
    if (kind === "map" && RETIRED_MAP_ALIASES.has(id)) id = RETIRED_MAP_ALIASES.get(id);
    // 任何一次打开/切换地点都先收掉上一张图的浮层；同一张图上带 nodeId
    // 跳转也走这里，避免旧敌人气泡盖在新选中的标记上。
    closeMapFloatingLayers();
    // 怒焰星系：先选章节，再打开星系；星系侧栏只会使用已选章节的地图。
    // Keep this before every state mutation so the previous view never flashes.
    // Already inside a Footfall map / the system: returning from a map keeps
    // the chosen chapter instead of asking again.
    if (kind === "system" && id === "furibundus" && detail.skipChapterChooser !== true
      && dom.mapChoice && !inFootfallView()) {
      openFootfallChapterChooser(null, detail.chapterAnchor, {
        beforeSystem: true,
        eyebrow: localized(resolveEntry("system", id)?.name) || "怒焰星系",
        systemDetail: { ...detail, kind: "system", id, skipChapterChooser: true },
      });
      return true;
    }
    window.KoronusAnnotations?.setMode("off");
    // 虚空舰：直接落在「常驻舰桥」那张图上。整舰概览图只有一圈通往各甲板的
    // 入口，点进虚空舰看不到可读的舰内信息；story / system 两个入口都走这里。
    const redirectMap = entryRedirectMap(kind, id);
    if (redirectMap) {
      return open({ kind: "map", id: redirectMap, language: detail.language });
    }
    // Never render the sublocation overview: deep links / stray opens route
    // straight to the sublocation's first interior map.
    if (kind === "sublocation") {
      const ctx = sublocationContext(id);
      const firstMap = ctx && sublocationMapIds(ctx.sublocation)[0];
      if (firstMap) {
        open({ kind: "map", id: firstMap, language: detail.language });
        return true;
      }
    }
    if (state.open && state.current && state.current.kind === kind && state.current.id === id) {
      renderHeader();
      renderNavigationList();
      if (state.selected) renderDetail();
      if (detail.nodeId) {
        const node = mapNodesOf(state.current.entry).find((item) => String(item.id) === String(detail.nodeId));
        if (node) selectNode(node);
      }
      requestDraw();
      return true;
    }

    ++state.loadToken;
    state.pointers.clear();
    state.gesture = null;
    state.pinch = null;
    state.lastTap = null;
    state.suppressDblClickUntil = 0;
    state.hovered = null;
    state.hasInteracted = false;
    state.hasSize = false;
    state.width = 0;
    state.height = 0;
    state.dpr = 0;
    state.open = true;
    const entry = resolveEntry(kind, id);
    // Standalone story entries (DLC1) resolve straight to their hub map, so
    // hash links and the back arrow never land on a one-card chooser.
    if (kind === "story" && entry && entry.directMap && entry.mapId) {
      return open({ kind: "map", id: entry.mapId, language: detail.language });
    }
    const context = kind === "sublocation" ? sublocationContext(id) : null;
    state.current = { kind, id, entry, context };
    state.arrowDraft = null;
    window.KoronusAnnotations?.setMode("off");
    state.errorKey = entry ? null : dataset() ? "noEntry" : "noData";
    const virtual = kind === "sublocation" || (kind === "story" && entry && !entry.image);
    dom.view.hidden = false;
    dom.view.classList.toggle("location-chooser", Boolean(virtual));
    document.body.classList.add("location-open");
    if (dom.canvas) dom.canvas.hidden = Boolean(virtual);
    if (dom.zoomToolbar) dom.zoomToolbar.hidden = Boolean(virtual);
    if (dom.hint) dom.hint.hidden = Boolean(virtual);
    if (dom.scaleReadout) dom.scaleReadout.hidden = Boolean(virtual);
    if (dom.panel) dom.panel.hidden = true;
    renderHeader();
    resizeCanvas();
    writeHash(kind, id);
    if (entry && !virtual) {
      setGeometry(entry);
      fitView();
      loadMapImage(entry);
    } else {
      setLoading(false);
      requestDraw();
    }
    if (entry && detail.nodeId) {
      const node = mapNodesOf(entry).find((item) => String(item.id) === String(detail.nodeId));
      if (node) selectNode(node);
    }
    syncStoryTree();
    // 怒焰星系的章节选择已在 openNow 入口处完成，这里不再二次弹框。
    // The chart keeps its system detail panel for the same system the map
    // belongs to; app.js moves that panel into this view when it hears this.
    window.dispatchEvent(new CustomEvent("koronus:location-shown", {
      detail: {
        kind,
        id: String(id),
        systemId: kind === "system"
          ? String(id)
          : (entry && (entry.parentSystemId || entry.systemId)) || null,
      },
    }));
    return true;
  }

  function open(detail) {
    if (!dom) {
      pendingOpen = detail;
      return false;
    }
    return openNow(detail);
  }

  // 剧情任务树按钮：仅在选中星系 / 星球 / 星球内地图时出现。
  function syncStoryTree() {
    const api = window.KoronusStoryTree;
    if (!api) return;
    if (!state.open || !state.current) {
      api.hide();
      return;
    }
    const { kind, id, entry } = state.current;
    if (kind === "system") {
      api.sync(id, null, "location");
      return;
    }
    // 剧情地点（科摩罗、虚空舰等）本身也是一个入口：它的子地点地图可能挂树。
    if (kind === "story") {
      api.sync(id, null, "location");
      return;
    }
    if (kind === "map" && entry) {
      let systemId = entry.parentSystemId ?? entry.systemId ?? null;
      // DLC4 和虚空舰的地图条目 systemId 是 null。只按地图开，fab 就只给当前图
      // 那一棵；先从这张图挂的树反推星系，才能翻到同章节的全部剧情树。
      if (!systemId && api.systemForMap) systemId = api.systemForMap(id);
      api.sync(systemId, id, "location");
      return;
    }
    api.hide();
  }

  // 旧版在这里清理“上一次打开的地点”缓存；本版没有这项持久化状态，
  // 保留空实现，避免 close() 因为旧调用未定义而中断。
  function clearLastView() {}

  function close() {
    if (!state.open) return;
    window.KoronusAchievementTrophies?.close();
    ++state.loadToken;
    cancelCameraAnimation();
    const previous = state.current ? { kind: state.current.kind, id: state.current.id } : null;
    closeMapFloatingLayers();
    clearQuestChainOverlay(true);
    state.open = false;
    if (state.frame) window.cancelAnimationFrame(state.frame);
    state.frame = 0;
    if (state.wheelFrame) window.cancelAnimationFrame(state.wheelFrame);
    state.wheelFrame = 0;
    if (state.zoomTimer) window.clearTimeout(state.zoomTimer);
    state.zoomTimer = 0;
    state.wheelDelta = 0;
    state.wheelPoint = null;
    state.zoomActive = false;
    state.current = null;
    state.image = null;
    state.imageReady = false;
    state.pointers.clear();
    state.gesture = null;
    state.pinch = null;
    state.arrowDraft = null;
    document.body.classList.remove("sidebar-resizing");
    window.clearTimeout(state.toastTimer);
    if (dom) {
      dom.view.hidden = true;
      if (dom.loading) dom.loading.hidden = true;
      if (dom.toast) dom.toast.hidden = true;
    }
    document.body.classList.remove("location-open");
    clearHash();
    clearLastView();
    syncStoryTree();
    window.dispatchEvent(new CustomEvent("koronus:location-closed", { detail: previous }));
  }

  // 从成就卡点进地图时 achievements.js 会在 sessionStorage 留下来源标记。
  // 返回时若上一页就是成就页，直接 history.back() 复用浏览器缓存的成就页：
  // 不重新加载、不重绘、不滚动；无法确认时才退回普通跳转。
  function returnToAchievementByHistory() {
    if (!RETURN_URL || !/^(?:\.\/)?achievements\.html(?:[?#]|$)/.test(RETURN_URL)) return false;
    try {
      const raw = sessionStorage.getItem("rt-ach-to-map");
      if (!raw) return false;
      const mark = JSON.parse(raw);
      if (!mark || !mark.from || !mark.to) return false;
      const from = new URL(mark.from, location.href);
      if (from.pathname.split("/").pop() !== "achievements.html") return false;
      const expected = new URL(mark.to, location.href);
      const current = new URL(location.href);
      if (expected.pathname !== current.pathname || expected.search !== current.search) return false;
      if (history.length <= 1) return false;
      sessionStorage.removeItem("rt-ach-to-map");
      history.back();
      return true;
    } catch (err) {
      return false;
    }
  }

  // 弹层里的「成就名」和「成就界面 →」在从成就页进来时也直接退回缓存页。
  document.addEventListener("click", (ev) => {
    const link = ev.target && ev.target.closest
      ? ev.target.closest(".ach-pin-pop-name, .ach-pin-pop-open")
      : null;
    if (!link) return;
    if (returnToAchievementByHistory()) {
      ev.preventDefault();
      ev.stopPropagation();
    }
  }, true);

  function goBack() {
    // 从成就 / 搜索带 back 参数进来时，返回键就是“回成就”，不再逐级退星系。
    if (RETURN_URL) {
      if (returnToAchievementByHistory()) return;
      location.href = RETURN_URL;
      return;
    }
    if (!state.current) return;
    const target = backTarget();
    if (target) {
      open(target);
      return;
    }
    if (state.current.kind === "map") {
      const system = parentSystem();
      if (system) {
        open({ kind: "system", id: system.id });
        return;
      }
      if (state.current.entry && state.current.entry.systemId !== undefined && state.current.entry.systemId !== null && state.current.entry.systemId !== "") {
        showToast(t("noParent"));
      }
    }
    close();
  }

  function shipExitLinks(node) {
    return (node.choices || []).map((choice) => {
      if (!choice) return null;
      if (choice.kind === "system" && choice.systemId) {
        return { systemId: choice.systemId, name: localizedPair(choice.name) || { zh: t("leavePoint"), en: t("leavePoint") } };
      }
      if (choice.mapId && findMap(choice.mapId)) {
        return { mapId: choice.mapId, name: mapNamePair(findMap(choice.mapId)) || localizedPair(choice.name) };
      }
      return null;
    }).filter(Boolean);
  }

  function openShipExit(node, anchor) {
    const links = shipExitLinks(node);
    if (links.length) {
      openMapChoices(links, anchor, { titleKey: "chooseDestination", eyebrowKey: "shipExitTag" });
      return;
    }
    if (node.systemId) open({ kind: "system", id: node.systemId });
  }

  function enterNode(node, anchor) {
    if (!node || !state.current) return;
    if (node.type === "ship-exit") {
      openShipExit(node, anchor);
      return;
    }
    // 同一张图内的成对出入口：不切图，直接平移到对面那个门并选中。
    if (node.type === "entrance" && node.linkedNodeId && node.targetMapId === state.current.id) {
      if (jumpToLinkedEntrance(node)) return;
    }
    // Area exits always travel straight to the linked area in one click.
    if (node.type === "entrance" && node.targetMapId) {
      open({ kind: "map", id: node.targetMapId });
      return;
    }
    const isSystem = state.current.kind === "system";
    const isStoryPoint = (state.current.kind === "map" || state.current.kind === "story") && node.type === "point";
    if (!isSystem && !isStoryPoint) return;
    if (node.action === "sector") {
      close();
      return;
    }
    if (isFootfallEntryNode(node)) {
      const chapter = state.footfallChapter || "2";
      // 点落脚港只给四项：港口、中庭、阴影区、殉道之魂。降落图排前面，
      // 两个子地点（阴影区 / 殉道之魂）接在后面；仓库、下层区不进这个菜单。
      const links = footfallChapterLinks(node, chapter);
      const subs = nodeChoices(node).filter((choice) => choice && choice.sublocationId);
      const merged = links.concat(subs);
      if (merged.length) {
        openMapChoices(merged, anchor, { titleKey: "chooseMap", eyebrowKey: "" });
        return;
      }
      openFootfallChapterChooser(node, anchor);
      return;
    }
    openMapChoices(nodeChoices(node), anchor);
  }

  function eventPoint(event) {
    const rect = dom.canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (state.width / Math.max(1, rect.width)),
      y: (event.clientY - rect.top) * (state.height / Math.max(1, rect.height)),
    };
  }

  function segmentDistance(point, from, to) {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const lengthSq = dx * dx + dy * dy;
    if (!lengthSq) return Math.hypot(point.x - from.x, point.y - from.y);
    const t = Math.max(0, Math.min(1, ((point.x - from.x) * dx + (point.y - from.y) * dy) / lengthSq));
    return Math.hypot(point.x - (from.x + dx * t), point.y - (from.y + dy * t));
  }

  function hitTest(point) {
    state.storyArrowTarget = null;
    state.storyArrowSeq = null;
    state.storyArrowHoverKey = "";
    const entry = state.current && state.current.entry;
    if (!entry) return null;
    let closest = null;
    let closestDistance = Infinity;
    // A bubble is one target, so it is tested before individual pins; otherwise
    // a pin hidden inside the bubble would steal the click.
    const groups = bubbleCache.mapKey === currentMapKey() ? bubbleCache.groups : [];
    for (const group of groups) {
      if (!group.bubble || !group.point) continue;
      const distance = Math.hypot(point.x - group.point.x, point.y - group.point.y);
      if (distance <= 26 && distance < closestDistance) {
        closest = enemyClusterProxy(group);
        closestDistance = distance;
      }
    }
    if (closest) return closest;
    pinLayoutFor(entry);
    // 剧情书标替代了星球图标，点书或下方地点名都算点中该点位。
    if (state.storyLayer) {
      for (const group of dlc4VisibleStoryGroups(entry)) {
        const anchor = pinPoint(group.node);
        const distance = Math.hypot(point.x - anchor.x, point.y - anchor.y);
        if (distance <= 27 && distance < closestDistance) {
          closest = group.node;
          closestDistance = distance;
        }
      }
      if (closest) return closest;
      // 箭头线本身也是热区：点箭头等于跳到箭头指向的下一个点位。
      for (const arrow of Array.isArray(state.storyArrows) ? state.storyArrows : []) {
        const distance = segmentDistance(point, arrow.from, arrow.to);
        if (distance <= 6.5 && distance < closestDistance) {
          closest = arrow.node;
          closestDistance = distance;
          state.storyArrowTarget = arrow.node;
          state.storyArrowSeq = arrow.seq ?? null;
          state.storyArrowHoverKey = `${Math.round(arrow.from.x)},${Math.round(arrow.from.y)}->${arrow.node.id}`;
        }
      }
      if (closest) return closest;
    }
    for (const node of mapNodesOf(entry)) {
      if (!nodeVisibleOnMap(node)) continue;
      if (!finiteNumber(node.px) || !finiteNumber(node.py)) continue;
      if (!dlc4NodePassesFilter(node)) continue;
      if (clusterOfNode(node)) continue;
      const nodePoint = pinPoint(node);
      const distance = Math.hypot(point.x - nodePoint.x, point.y - nodePoint.y);
      if (distance <= 25 && distance < closestDistance) {
        closest = node;
        closestDistance = distance;
      }
    }
    return closest;
  }

  function beginPinch() {
    const points = Array.from(state.pointers.values());
    if (points.length < 2) return;
    const first = points[0];
    const second = points[1];
    const midpoint = { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 };
    state.pinch = {
      distance: Math.max(1, Math.hypot(first.x - second.x, first.y - second.y)),
      scale: state.scale,
      anchorX: (midpoint.x - state.offsetX) / state.scale,
      anchorY: (midpoint.y - state.offsetY) / state.scale,
    };
    if (state.gesture) {
      state.gesture.multi = true;
      state.gesture.moved = true;
    }
  }

  // 画布尺寸/像素比变了以后，指针记录里的坐标全部作废；再拿它们算增量会把
  // 地图一次甩到 pan 边界（页面缩放的典型症状）。这里统一收尾。
  function cancelActivePointerGesture() {
    if (dom && dom.canvas) {
      const captureIds = new Set(state.pointers.keys());
      if (state.trophyDrag && state.trophyDrag.pointerId != null) captureIds.add(state.trophyDrag.pointerId);
      for (const pointerId of captureIds) {
        try {
          dom.canvas.releasePointerCapture(pointerId);
        } catch {
          // 浏览器可能已经隐式释放。
        }
      }
      dom.canvas.style.cursor = window.KoronusAnnotations?.isMode("marker") ? "crosshair" : "";
    }
    state.pointers.clear();
    state.gesture = null;
    state.pinch = null;
    state.arrowDraft = null;
    state.trophyDrag = null;
  }

  function onPointerDown(event) {
    if (!state.open || (event.pointerType === "mouse" && event.button !== 0)) return;
    cancelCameraAnimation();
    window.KoronusAchievementTrophies?.close();
    event.preventDefault();
    const point = eventPoint(event);
    // 奖杯可以被按住拖动：底部「本图成就」里的奖杯拖到地图上后固定成坐标点位；
    // 已经有坐标的奖杯也能再次拖动调整。没拖动就照旧当点击打开弹层。
    const trophyUnderPointer = trophyAt(point);
    if (trophyUnderPointer) {
      state.trophyDrag = {
        pointerId: event.pointerId,
        pin: trophyUnderPointer,
        startX: point.x,
        startY: point.y,
        x: point.x,
        y: point.y,
        moved: false,
      };
      try {
        dom.canvas.setPointerCapture(event.pointerId);
      } catch {
        // 指针捕获只是增强，失败时仍可工作。
      }
      dom.canvas.focus({ preventScroll: true });
      if (dom.hoverNote) dom.hoverNote.hidden = true;
      state.hoveredTrophy = trophyUnderPointer;
      dom.canvas.style.cursor = "grab";
      requestDraw();
      return;
    }
    // Marker mode owns the left drag: it draws a directed arrow instead of
    // panning the map. Touch stays on pan/pinch because it has no right click.
    if (event.pointerType !== "touch"
      && state.current && state.current.kind === "map"
      && window.KoronusAnnotations?.isMode("marker")) {
      closeMapContextMenu();
      const start = snappedArrowPoint(point);
      state.arrowDraft = {
        pointerId: event.pointerId,
        start,
        current: start,
        moved: false,
      };
      try {
        dom.canvas.setPointerCapture(event.pointerId);
      } catch {
        // The pointer still works without capture in the same viewport.
      }
      dom.canvas.focus({ preventScroll: true });
      dom.canvas.style.cursor = "crosshair";
      requestDraw();
      return;
    }
    state.pointers.set(event.pointerId, point);
    try {
      dom.canvas.setPointerCapture(event.pointerId);
    } catch {
      // Pointer capture is an enhancement; the remaining handlers still work.
    }
    dom.canvas.focus({ preventScroll: true });
    if (state.pointers.size === 1) {
      state.gesture = {
        pointerId: event.pointerId,
        pointerType: event.pointerType,
        startX: point.x,
        startY: point.y,
        lastX: point.x,
        lastY: point.y,
        startedAt: performance.now(),
        moved: false,
        multi: false,
      };
      state.pinch = null;
    } else {
      beginPinch();
    }
  }

  // 悬停浮现自定义备注：储藏点 / NPC / 星球等节点 / 自定义标点。
  // 文字按原段落换行；备注里的第一张图单独交给悬浮框显示。
  const NOTE_BLOCK_TAGS = new Set([
    "ADDRESS", "ARTICLE", "ASIDE", "BLOCKQUOTE", "DD", "DIV", "DL", "DT", "FIGCAPTION",
    "FIGURE", "FOOTER", "H1", "H2", "H3", "H4", "H5", "H6", "HEADER", "LI", "MAIN",
    "NAV", "OL", "P", "PRE", "SECTION", "TABLE", "TR", "UL",
  ]);

  function htmlToNoteText(html, includeImageAlt = true) {
    if (!html) return "";
    try {
      const holder = document.createElement("div");
      holder.innerHTML = html;
      // contenteditable 常写成「裸文本 + 嵌套 div」：只给块级元素补结尾换行，
      // 会漏掉裸文本 → 第一个块、以及嵌套块开始处的边界，前两行就会挤成一排。
      // 所以块级元素前后都断行，再统一压空白。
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
      walk(holder);
      let text = out
        .replace(/\r/g, "")
        .replace(/[ \t\u00a0]+/g, " ")
        .replace(/ *\n */g, "\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim();
      if (includeImageAlt) {
        holder.querySelectorAll("img").forEach((img) => {
          const alt = (img.getAttribute("alt") || "").trim();
          if (alt) text += (text ? "\n" : "") + alt;
        });
      }
      return text;
    } catch {
      return "";
    }
  }

  function firstNoteImage(html) {
    if (!html) return "";
    try {
      const holder = document.createElement("div");
      holder.innerHTML = html;
      const image = holder.querySelector("img[src]");
      const src = image ? image.getAttribute("src") || "" : "";
      return /^data:image\/(?:jpeg|png|webp);base64,/i.test(src) ? src : "";
    } catch {
      return "";
    }
  }

  function hoverNoteContent(point, hoveredNode) {
    // 自定义标点优先（和 hitTest 的绘制层级一致，标点浮在节点上层）
    const marker = window.KoronusAnnotations?.hitMarker?.(currentMapKey(), point.x, point.y);
    if (marker) {
      const html = localized(marker.note) || "";
      const content = { text: htmlToNoteText(html, false), image: firstNoteImage(html) };
      if (!content.image && marker.images?.length) content.image = marker.images[0].src || "";
      if (content.text || content.image) return content;
    }
    if (!hoveredNode) return { text: "", image: "" };
    const node = hoveredNode.__clusterProxy ? null : hoveredNode;
    if (!node) return { text: "", image: "" };
    const checkText = skillPointHoverText(node);
    let content = { text: "", image: "" };
    // 与 renderDetail 完全同源：系统视图里所有节点（含 cache/npc）都用 nodeNotes；
    // 只有地点地图内部的储藏点/NPC 才用 cacheNoteKey / npcNoteKey。
    const inSystemView = Boolean(state.current && state.current.kind === "system");
    if (!inSystemView) {
      const kind = node.type || node.kind || "";
      if (kind === "cache" || kind === "loot") {
        // 和详情框的备注编辑框一致：玩家手写备注优先；没有手写时回退到
        // 节点自带的 note（书标的自定义说明），这样悬停书标也能直接看提示。
        const saved = window.KoronusNotes?.get?.(cacheNoteKey(node)) || "";
        const fallback = localized(node.note) || "";
        const html = saved || fallback;
        content = { text: htmlToNoteText(html, false), image: firstNoteImage(html) };
        return {
          text: [checkText, content.text].filter(Boolean).join("\n\n"),
          image: content.image,
        };
      }
      if (kind === "npc") {
        const html = window.KoronusNotes?.get?.(npcNoteKey(node)) || "";
        content = { text: htmlToNoteText(html, false), image: firstNoteImage(html) };
        // NPC 身上挂着调查记录时（例如方舟舞女换磨牙石），悬浮框也要能直接
        // 看到“先搜谁、交给谁、别先给谁”的顺序，而不是只有玩家自己写的备注。
        const record = investigationRecord(node);
        const recordText = record
          ? (record.story || []).map((row) => localized(row)).filter(Boolean).join("\n\n")
          : "";
        return {
          text: [checkText, recordText, content.text].filter(Boolean).join("\n\n"),
          image: content.image,
        };
      }
    }
    const html = nodeNoteDisplay(node.id) || "";
    content = { text: htmlToNoteText(html, false), image: firstNoteImage(html) };
    return {
      text: [checkText, content.text].filter(Boolean).join("\n\n"),
      image: content.image,
    };
  }

  function dlc4StoryTaskNamesFor(node, seq) {
    const entry = state.current && state.current.entry;
    if (!node || !dlc4StoryVisible(entry)) return "";
    let rows = dlc4StoryRows(entry).filter((row) => row.node === node);
    if (seq != null) {
      const exact = rows.filter((row) => row.seq === seq);
      if (exact.length) rows = exact;
    }
    return [...new Set(rows.map((row) => dlc4StoryLabel(row.stop)).filter(Boolean))].join(" / ");
  }

  function storyArrowHintText(node, seq) {
    if (!node) return "";
    const name = dlc4PlaceName(node) || entityName(node, "unknownName") || "";
    if (!name) return "";
    const task = dlc4StoryTaskNamesFor(node, seq);
    if (state.language === "zh") {
      return task
        ? `下步剧情：${task}｜${name}，点击跳转`
        : `下步剧情：${name}，点击跳转`;
    }
    return task
      ? `Next story: ${task} | ${name}. Click to jump.`
      : `Next story: ${name}. Click to jump.`;
  }

  function setHoverNoteContent(point, content) {
    if (!dom.hoverNote) return;
    const label = content && content.label ? String(content.label) : "";
    const text = content && content.text ? String(content.text) : "";
    const image = content && content.image ? String(content.image) : "";
    if (!label && !text && !image) {
      dom.hoverNote.hidden = true;
      return;
    }
    // 星系视图的悬浮框按段落拆开，每段自动首行缩进；地图内的备注仍按整块显示。
    const inSystemView = Boolean(state.current && state.current.kind === "system");
    dom.hoverNote.classList.toggle("auto-indent", inSystemView);
    const nodes = [];
    if (label) {
      const title = document.createElement("div");
      title.className = "location-hover-note-label" + (content && content.labelTag ? " ach-hover-gold-tag" : "");
      title.textContent = label;
      nodes.push(title);
    }
    const paragraphs = text.split(/\n{2,}/).map((part) => part.trim()).filter(Boolean);
    paragraphs.forEach((part) => {
      const line = document.createElement("p");
      line.className = "location-hover-note-line";
      line.textContent = part;
      nodes.push(line);
    });
    if (image) {
      const thumb = document.createElement("img");
      thumb.className = "location-hover-note-image";
      thumb.src = image;
      thumb.alt = "";
      nodes.push(thumb);
    }
    dom.hoverNote.replaceChildren(...nodes);
    dom.hoverNote.hidden = false;
    const rect = dom.stage.getBoundingClientRect();
    const x = point.x;
    const y = point.y;
    const place = () => {
      dom.hoverNote.style.left = `${Math.max(8, Math.min(x, rect.width - dom.hoverNote.offsetWidth - 18))}px`;
      dom.hoverNote.style.top = `${Math.max(8, Math.min(y, rect.height - dom.hoverNote.offsetHeight - 18))}px`;
    };
    place();
    const thumb = dom.hoverNote.querySelector(".location-hover-note-image");
    if (thumb) {
      const noteEl = dom.hoverNote;
      thumb.addEventListener("load", () => {
        if (noteEl.contains(thumb)) place();
      }, { once: true });
    }
  }

  function setHoverNoteText(point, text) {
    setHoverNoteContent(point, { text, image: "" });
  }

  function setHoverNote(point, hoveredNode) {
    setHoverNoteContent(point, hoverNoteContent(point, hoveredNode));
  }

  function onPointerMove(event) {
    if (!state.open) return;
    const point = eventPoint(event);
    if (state.trophyDrag && state.trophyDrag.pointerId === event.pointerId) {
      event.preventDefault();
      state.trophyDrag.x = point.x;
      state.trophyDrag.y = point.y;
      if (!state.trophyDrag.moved
        && Math.hypot(point.x - state.trophyDrag.startX, point.y - state.trophyDrag.startY) > 5) {
        state.trophyDrag.moved = true;
      }
      if (state.trophyDrag.moved) {
        state.hoveredTrophy = null;
        state.hovered = null;
        if (dom.hoverNote) dom.hoverNote.hidden = true;
        dom.canvas.style.cursor = "grabbing";
      }
      requestDraw();
      return;
    }
    if (state.arrowDraft && state.arrowDraft.pointerId === event.pointerId) {
      event.preventDefault();
      const current = snappedArrowPoint(point);
      const distance = Math.hypot(current.x - state.arrowDraft.start.x, current.y - state.arrowDraft.start.y);
      if (distance > 5) state.arrowDraft.moved = true;
      state.arrowDraft.current = current;
      if (dom.hoverNote) dom.hoverNote.hidden = true;
      requestDraw();
      return;
    }
    if (!state.pointers.has(event.pointerId)) {
      if (event.pointerType === "mouse") {
        // 奖杯压在最上层：鼠标在奖杯上时不穿透到下面的点位。
        const trophy = trophyAt(point);
        if (trophy) {
          state.storyArrowTarget = null;
          state.storyArrowSeq = null;
          state.storyArrowHoverKey = "";
          if (state.hoveredTrophy !== trophy) {
            state.hoveredTrophy = trophy;
            state.hovered = null;
            requestDraw();
          }
          dom.canvas.style.cursor = "grab";
          // 悬浮框 = 标签（成就序号·成就名，非自定义文本）+ 该点位自己的自定义文本。
          const trophies = window.KoronusAchievementTrophies || {};
          const trophyHoverLabel = trophies.hoverLabelFor?.(trophy) || trophies.labelFor?.(trophy) || "";
          const trophyHoverText = trophies.hoverTextFor?.(trophy, state.language) || "";
          setHoverNoteContent(point, { label: trophyHoverLabel, labelTag: true, text: trophyHoverText, image: "" });
          return;
        }
        if (state.hoveredTrophy) {
          state.hoveredTrophy = null;
          requestDraw();
        }
        const previousArrowKey = state.storyArrowHoverKey;
        const hovered = hitTest(point);
        const arrowTarget = state.storyArrowTarget;
        const arrowChanged = previousArrowKey !== state.storyArrowHoverKey;
        // 门本身优先：只有没压到门/点位时，才去命中门与门之间的连线。
        const link = hovered ? null : connectorHitTest(point);
        CONNECTOR.pointer = { x: point.x, y: point.y };
        const linkChanged = (CONNECTOR.hovered ? CONNECTOR.hovered.id : "") !== (link ? link.id : "");
        CONNECTOR.hovered = link;
        if (hovered !== state.hovered) {
          state.hovered = hovered;
          dom.canvas.style.cursor = window.KoronusAnnotations?.isMode("marker")
            ? "crosshair"
            : (hovered || window.KoronusAnnotations?.hitMarker(currentMapKey(), point.x, point.y) ? "pointer" : "grab");
          requestDraw();
        } else if (linkChanged || arrowChanged) {
          requestDraw();
        }
        if (arrowTarget) setHoverNoteText(point, storyArrowHintText(arrowTarget, state.storyArrowSeq));
        else setHoverNote(point, hovered);
      } else {
        // 拖动画布时收起悬浮框
        if (dom.hoverNote) dom.hoverNote.hidden = true;
      }
      return;
    }
    event.preventDefault();
    const previous = state.pointers.get(event.pointerId);
    state.pointers.set(event.pointerId, point);
    if (state.pointers.size >= 2 && state.pinch) {
      const points = Array.from(state.pointers.values());
      const first = points[0];
      const second = points[1];
      const distance = Math.max(1, Math.hypot(first.x - second.x, first.y - second.y));
      const midpoint = { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 };
      const nextScale = clamp(state.pinch.scale * (distance / state.pinch.distance), state.minScale, state.maxScale);
      state.scale = nextScale;
      state.offsetX = midpoint.x - state.pinch.anchorX * state.scale;
      state.offsetY = midpoint.y - state.pinch.anchorY * state.scale;
      state.hasInteracted = true;
      constrainView();
      updateControls();
      requestDraw();
      return;
    }
    if (state.gesture && state.pointers.size === 1) {
      const dx = point.x - previous.x;
      const dy = point.y - previous.y;
      // 兜底：真遇到坐标系整体跳变（浏览器缩放、外接屏、切换显示器缩放），
      // 一帧内不可能有这么大的真实位移，忽略这一帧而不是把地图甩出去。
      if (Math.hypot(dx, dy) > Math.max(600, state.width * 0.6)) {
        return;
      }
      if (!state.gesture.moved && Math.hypot(point.x - state.gesture.startX, point.y - state.gesture.startY) > 5) {
        state.gesture.moved = true;
      }
      state.gesture.lastX = point.x;
      state.gesture.lastY = point.y;
      if (state.gesture.moved) {
        state.offsetX += dx;
        state.offsetY += dy;
        state.hasInteracted = true;
        dom.canvas.style.cursor = "grabbing";
        constrainView();
        requestDraw();
      }
    }
  }

  // 拖地图时不要留下浏览器原生文本选区：鼠标若从悬浮备注等 DOM 覆盖层起手，
  // 原生选择会一路扩到页面末尾，看起来像“选中了所有文本”。
  function clearStageSelection() {
    const selection = window.getSelection ? window.getSelection() : null;
    if (!selection || selection.isCollapsed || !selection.rangeCount) return;
    const anchor = selection.anchorNode;
    if (!anchor) return;
    const host = anchor.nodeType === 1 ? anchor : anchor.parentNode;
    if (host && dom.stage && dom.stage.contains(host)) selection.removeAllRanges();
  }

  function finishPointer(event, cancelled) {
    if (state.trophyDrag && state.trophyDrag.pointerId === event.pointerId) {
      const drag = state.trophyDrag;
      state.trophyDrag = null;
      try {
        dom.canvas.releasePointerCapture(event.pointerId);
      } catch {
        // Capture may already have been released by the browser.
      }
      if (cancelled) {
        state.hoveredTrophy = null;
        requestDraw();
        return;
      }
      if (!drag.moved) {
        openTrophy(drag.pin, event);
        return;
      }
      const drop = trophyDropPoint({ x: drag.x, y: drag.y });
      const entry = state.current && state.current.entry;
      if (drop && entry && window.KoronusAchievementTrophies?.setManualPin) {
        const ok = window.KoronusAchievementTrophies.setManualPin(entry.id, drag.pin, drop.x, drop.y);
        if (ok) {
          showToast(`已将成就 ${drag.pin.num} 固定到此地图点位`);
        } else {
          showToast("固定成就点位失败");
        }
      } else {
        showToast("超出地图范围");
      }
      state.hoveredTrophy = null;
      state.hovered = null;
      dom.canvas.style.cursor = "grab";
      requestDraw();
      return;
    }
    if (state.arrowDraft && state.arrowDraft.pointerId === event.pointerId) {
      const draft = state.arrowDraft;
      state.arrowDraft = null;
      try {
        dom.canvas.releasePointerCapture(event.pointerId);
      } catch {
        // Capture may already have been released by the browser.
      }
      const distance = Math.hypot(draft.current.x - draft.start.x, draft.current.y - draft.start.y);
      if (!cancelled && draft.moved && distance >= 10) {
        window.KoronusAnnotations?.addArrow?.(
          currentMapKey(),
          draft.start.normalizedX,
          draft.start.normalizedY,
          draft.current.normalizedX,
          draft.current.normalizedY,
        );
      }
      dom.canvas.style.cursor = "crosshair";
      requestDraw();
      return;
    }
    if (!state.pointers.has(event.pointerId)) return;
    const point = state.pointers.get(event.pointerId);
    const gesture = state.gesture;
    const wasMulti = Boolean(gesture && gesture.multi);
    state.pointers.delete(event.pointerId);
    try {
      dom.canvas.releasePointerCapture(event.pointerId);
    } catch {
      // Capture may already have been released by the browser.
    }
    if (cancelled) {
      if (!state.pointers.size) {
        state.gesture = null;
        state.pinch = null;
      }
      return;
    }
    if (!wasMulti && gesture && !gesture.moved && state.pointers.size === 0 && performance.now() - gesture.startedAt < 700) {
      const trophy = trophyAt(point);
      if (trophy) {
        openTrophy(trophy, event);
        return;
      }
      const marker = window.KoronusAnnotations?.hitMarker(currentMapKey(), point.x, point.y);
      if (marker) {
        window.KoronusAnnotations.openFor(marker.key, marker.title?.zh || marker.title?.en || "", event.clientX, event.clientY);
      } else if (window.KoronusAnnotations?.isMode("marker")) {
        // 标点模式下左键只负责选点/查看，真正落点是右键。
      } else {
        const node = hitTest(point);
        if (node) {
          if (node.type === "enemyCluster") {
            openEnemyClusterPopover(node.group, event);
            return;
          }
          if (state.storyArrowTarget === node) {
            // 点剧情箭头 = 把视图送到箭头指向的下一个地点。
            state.storyArrowTarget = null;
            state.storyArrowSeq = null;
            focusStoryNode(node);
            return;
          }
          selectNode(node);
          if (node.type === "door") {
            // Doors to areas without their own map open a panel instead of
            // navigating, because that is where their content lives.  A door
            // that already has its own map goes straight there.
            const directMapId = doorDirectMapId(node);
            if (directMapId) {
              dom.doorPopover.hidden = true;
              open({ kind: "map", id: directMapId });
            } else {
              openDoorPopover(node, event);
            }
          } else if (node.type === "entrance" && node.targetMapId) {
            // One click on an area exit travels to the linked area.
            enterNode(node, event);
          } else if (node.type === "ship-exit") {
            // The green leave point opens its destination panel immediately.
            enterNode(node, event);
          } else if (gesture.pointerType === "touch") {
            const now = performance.now();
            if (state.lastTap && state.lastTap.node === node && now - state.lastTap.time < 340) {
              state.lastTap = null;
              state.suppressDblClickUntil = now + 600;
              enterNode(node, event);
            } else {
              state.lastTap = { node, time: now };
            }
          }
        } else {
          closeDetail();
        }
      }
    }
    if (state.pointers.size === 1) {
      const remaining = Array.from(state.pointers.entries())[0];
      state.pinch = null;
      state.gesture = {
        pointerId: remaining[0],
        pointerType: "touch",
        startX: remaining[1].x,
        startY: remaining[1].y,
        lastX: remaining[1].x,
        lastY: remaining[1].y,
        startedAt: performance.now(),
        moved: true,
        multi: false,
      };
    } else if (!state.pointers.size) {
      state.gesture = null;
      state.pinch = null;
    }
    // 真正拖动过才清理选区：单击选中节点/文字时不动用户的选择。
    if (gesture && gesture.moved) clearStageSelection();
        const markerHovered = window.KoronusAnnotations?.hitMarker(currentMapKey(), point.x, point.y);
        const trophyHovered = trophyAt(point);
        dom.canvas.style.cursor = window.KoronusAnnotations?.isMode("marker")
          ? "crosshair"
          : (trophyHovered ? "grab" : (hitTest(point) || markerHovered ? "pointer" : "grab"));
  }

  function onWheel(event) {
    if (!state.open || !state.current || !state.current.entry) return;
    cancelCameraAnimation();
    event.preventDefault();
    // offsetX/Y match the canvas CSS box, which resizeCanvas keeps equal to
    // state.width/height. Fall back to a rect read only if the browser does
    // not provide offsets (e.g. some synthetic events).
    const point = Number.isFinite(event.offsetX) && Number.isFinite(event.offsetY)
      ? { x: event.offsetX, y: event.offsetY }
      : eventPoint(event);
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? state.height : 1;
    state.wheelDelta += event.deltaY * unit;
    state.wheelPoint = point;
    state.zoomActive = true;
    if (state.zoomTimer) window.clearTimeout(state.zoomTimer);
    state.zoomTimer = window.setTimeout(() => {
      state.zoomTimer = 0;
      state.zoomActive = false;
      requestDraw();
    }, 160);
    // A high-resolution wheel or trackpad can fire several events per frame.
    // Apply them once per frame instead of running constrainView + DOM updates
    // for every single event.
    if (state.wheelFrame) return;
    state.wheelFrame = window.requestAnimationFrame(() => {
      state.wheelFrame = 0;
      const delta = state.wheelDelta;
      state.wheelDelta = 0;
      if (!delta || !state.wheelPoint) return;
      const factor = clamp(Math.exp(-delta * 0.0015), 0.5, 2);
      zoomAt(factor, state.wheelPoint.x, state.wheelPoint.y, true);
    });
  }

  function onDblClick(event) {
    if (!state.open || !state.current) return;
    event.preventDefault();
    if (performance.now() < state.suppressDblClickUntil) return;
    const point = eventPoint(event);
    if (window.KoronusAnnotations?.isMode("marker") || window.KoronusAnnotations?.hitMarker(currentMapKey(), point.x, point.y)) return;
    enterNode(hitTest(point), event);
  }

  function onKeyDown(event) {
    if (!state.open) return;
    // 编辑框里打字时，Esc（含输入法取消候选）与方向键都归输入框，
    // 这里提前退出，避免退出编辑模式把正在输入的名字刷回原文。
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
      if (window.KoronusText?.isEnabled()) {
        event.preventDefault();
        event.stopImmediatePropagation();
        window.KoronusText.setEnabled(false);
        return;
      }
    }
    const target = event.target;
    if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement || target.isContentEditable || target === dom.sidebarResizer) return;
    let handled = true;
    if (event.key === "Escape") {
      if (window.KoronusAnnotations?.isMode("marker")) setLocationMarkerMode(false);
      else if (equipmentWindows.length) closeEquipment();
      else if (dom && dom.mapChoice && !dom.mapChoice.hidden) closeMapChoices();
      else if (dom && dom.panel && !dom.panel.hidden) closeDetail();
      else close();
    } else if (event.key === "0") {
      fitView();
    } else if (event.key === "+" || event.key === "=") {
      zoomCenter(1.28);
    } else if (event.key === "-" || event.key === "_") {
      zoomCenter(1 / 1.28);
    } else if (event.key.startsWith("Arrow")) {
      const step = 70;
      if (event.key === "ArrowLeft") state.offsetX += step;
      if (event.key === "ArrowRight") state.offsetX -= step;
      if (event.key === "ArrowUp") state.offsetY += step;
      if (event.key === "ArrowDown") state.offsetY -= step;
      state.hasInteracted = true;
      constrainView();
      requestDraw();
    } else {
      handled = false;
    }
    if (handled) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }

  function onLanguage(event) {
    const detail = event && event.detail;
    const language = detail && detail.language;
    if (language !== "zh" && language !== "en") return;
    state.language = language;
    if (typeof detail.bilingual === "boolean") state.bilingual = detail.bilingual;
    if (state.open) {
      renderHeader();
      if (state.selected) renderDetail();
      if (state.equipmentItem) openEquipment(state.equipmentItem, state.selected);
      if (state.errorKey) setLoading(false);
      requestDraw();
    }
  }

  function parseHash() {
    const match = /^#location=(system|map|story|sublocation):([\s\S]+)$/.exec(location.hash);
    if (!match) return null;
    try {
      return { kind: match[1], id: decodeURIComponent(match[2]) };
    } catch {
      return { kind: match[1], id: match[2] };
    }
  }

  function bindEvents() {
    if (dom.back) dom.back.addEventListener("click", goBack);
    if (dom.closeDetail) dom.closeDetail.addEventListener("click", closeDetail);
    if (dom.favorite) dom.favorite.addEventListener("click", () => {
      const key = nodeRecordKey(state.selected);
      if (!key) return;
      window.KoronusFavorites?.toggle(key);
      renderDetail();
      renderCacheList();
      renderNavigationList();
    });
    if (dom.annotate) dom.annotate.addEventListener("click", (event) => {
      const node = state.selected;
      if (!node) return;
      const rect = event.currentTarget.getBoundingClientRect();
      openAnnotation(nodeRecordKey(node), entityName(node, "unknownName"), rect.left, rect.bottom + 8);
    });
    if (dom.favoriteMap) dom.favoriteMap.addEventListener("click", () => {
      const key = currentMapKey();
      if (!key) return;
      window.KoronusFavorites?.toggle(key);
      renderHeader();
    });
    if (dom.markerToggle) dom.markerToggle.addEventListener("click", () => setLocationMarkerMode(!window.KoronusAnnotations?.isMode("marker")));
    if (dom.filterToggle) dom.filterToggle.addEventListener("click", (event) => {
      event.stopPropagation();
      setLocationFilterPopover(dom.filterPopover?.hidden !== false);
    });
    if (dom.filterPopover) {
      dom.filterPopover.addEventListener("click", (event) => event.stopPropagation());
      dom.filterPopover.addEventListener("change", (event) => {
        const box = event.target;
        if (!box || box.type !== "checkbox") return;
        setDlc4Filter(box.dataset.locationFilter, box.checked);
      });
    }
    if (dom.storyLayer) dom.storyLayer.addEventListener("click", () => {
      state.storyLayer = !state.storyLayer;
      try {
        localStorage.setItem("koronus.dlc4StoryLayer", state.storyLayer ? "1" : "0");
      } catch (error) {}
      updateControls();
      // 按钮的明暗在 renderHeader 里同步，只刷画布不会变色。
      renderHeader();
      requestDraw();
    });
    if (dom.difficultyRange) dom.difficultyRange.addEventListener("input", (event) => setEnemyDifficulty(event.target.value));
    if (dom.zoomIn) dom.zoomIn.addEventListener("click", () => zoomCenter(1.28));
    if (dom.zoomOut) dom.zoomOut.addEventListener("click", () => zoomCenter(1 / 1.28));
    if (dom.fitButton) dom.fitButton.addEventListener("click", fitView);
    if (dom.search) dom.search.addEventListener("input", () => {
      state.cacheSearch = dom.search.value;
      renderCacheList();
      requestDraw();
    });
    if (dom.kinds) dom.kinds.addEventListener("change", (event) => {
      const box = event.target;
      if (!box || box.type !== "checkbox" || !box.value) return;
      state.kinds[box.value] = box.checked;
      // 关掉「成就」筛选：隐藏本图托盘和点位奖杯，同时收起已打开的奖杯弹层。
      if (box.value === "achievement" && !box.checked) {
        window.KoronusAchievementTrophies?.close?.();
        state.hoveredTrophy = null;
        state.selectedTrophyNum = null;
        if (dom.hoverNote) dom.hoverNote.hidden = true;
      }
      renderCacheList();
      requestDraw();
    });
    if (dom.banterCompanion) dom.banterCompanion.addEventListener("change", () => {
      state.banterCompanion = dom.banterCompanion.value || "";
      if (state.selected && state.selected.type === "banter" && !banterMatchesCompanion(state.selected)) {
        closeDetail();
      } else if (state.selected) {
        renderDetail();
      }
      renderCacheList();
      requestDraw();
    });
    sidebar()?.attach(dom.sidebar, { resizer: dom.sidebarResizer });
    window.addEventListener("koronus:sidebar-width", () => {
      resizeCanvas();
      if (!state.hasInteracted) fitView();
      else requestDraw();
    });
    window.addEventListener("koronus-achievement-pins-changed", () => {
      state.hoveredTrophy = null;
      state.selectedTrophyNum = null;
      requestDraw();
    });
    if (dom.mapChoiceClose) dom.mapChoiceClose.addEventListener("click", closeMapChoices);
    document.addEventListener("pointerdown", (event) => {
      if (dom && dom.mapChoice && !dom.mapChoice.hidden && !dom.mapChoice.contains(event.target)) {
        closeMapChoices();
      }
    });
    if (dom.equipmentClose) dom.equipmentClose.addEventListener("click", closeEquipment);
    if (dom.equipmentFavorite) dom.equipmentFavorite.addEventListener("click", () => {
      if (!state.equipmentItem) return;
      window.KoronusFavorites?.toggle(`item:${itemKey(state.equipmentItem)}`);
      updateFavoriteButton(dom.equipmentFavorite, `item:${itemKey(state.equipmentItem)}`);
    });
    if (dom.equipmentAnnotate) dom.equipmentAnnotate.addEventListener("click", (event) => {
      if (!state.equipmentItem) return;
      const rect = event.currentTarget.getBoundingClientRect();
      openAnnotation(`item:${itemKey(state.equipmentItem)}`, itemName(state.equipmentItem), rect.left, rect.bottom + 8);
    });
    if (dom.equipmentModal) dom.equipmentModal.addEventListener("click", (event) => {
      if (event.target === dom.equipmentModal) closeEquipment();
    });
    if (dom.canvas) {
      dom.canvas.style.touchAction = "none";
      dom.canvas.tabIndex = 0;
      dom.canvas.style.cursor = "grab";
      // 地图区域整体禁止原生文本选择与图片原生拖拽：覆盖层（悬浮备注、
      // 标点气泡等）一旦吃到指针，浏览器就会从锚点开始选择到页面末尾。
      if (dom.stage) {
        dom.stage.addEventListener("selectstart", (event) => {
          const target = event.target;
          if (!target || !target.closest) return;
          // 侧栏、详情面板和输入框里的文字仍然要能正常选中复制。
          if (target.closest(".location-sidebar, .location-panel, .panel, input, textarea, [contenteditable='true'], .annotation-editor")) return;
          event.preventDefault();
        });
        dom.stage.addEventListener("dragstart", (event) => {
          const target = event.target;
          if (target && target.closest && target.closest(".location-sidebar, .location-panel, .panel")) return;
          event.preventDefault();
        });
      }
      dom.canvas.addEventListener("pointerdown", onPointerDown);
      dom.canvas.addEventListener("pointermove", onPointerMove);
      dom.canvas.addEventListener("pointerup", (event) => finishPointer(event, false));
      dom.canvas.addEventListener("pointercancel", (event) => finishPointer(event, true));
      // 点击空白地图恢复全部路线；点击路线本身的处理在 SVG 命中层里。
      dom.canvas.addEventListener("click", () => {
        if (state.sceneRouteIsolated != null) setSceneRouteIsolation(null);
      });
      dom.canvas.addEventListener("lostpointercapture", (event) => {
        if (state.arrowDraft && state.arrowDraft.pointerId === event.pointerId) finishPointer(event, true);
        if (state.trophyDrag && state.trophyDrag.pointerId === event.pointerId) finishPointer(event, true);
      });
      dom.canvas.addEventListener("pointerleave", () => {
        if (!state.pointers.size) {
          state.hovered = null;
          state.storyArrowTarget = null;
          state.storyArrowSeq = null;
          state.storyArrowHoverKey = "";
          CONNECTOR.hovered = null;
          dom.canvas.style.cursor = "grab";
          if (dom.hoverNote) dom.hoverNote.hidden = true;
          requestDraw();
        }
      });
      dom.canvas.addEventListener("wheel", onWheel, { passive: false });
      dom.canvas.addEventListener("dblclick", onDblClick);
      dom.canvas.addEventListener("contextmenu", (event) => {
        event.preventDefault();
        if (!state.open || !state.current) return;
        // Text editing / annotation editing keep their own behaviour.
        if (window.KoronusText?.isEnabled?.() || window.KoronusAnnotations?.isMode?.("annotating")) return;
        const point = eventPoint(event);
        const trophy = trophyAt(point);
        if (trophy) {
          closeMapContextMenu();
          closeDoorPopover();
          openMapContextMenu(event.clientX, event.clientY, point, { type: "trophy", pin: trophy });
          return;
        }
        const trayHit = trophyTrayAt(point);
        if (trayHit && trayHit.hiddenCount > 0) {
          closeMapContextMenu();
          closeDoorPopover();
          openMapContextMenu(event.clientX, event.clientY, point, { type: "achievement-restore", count: trayHit.hiddenCount });
          return;
        }
        // 只有"标点模式"下右键才有地图编辑语义；平时右键=退回上一页。
        if (window.KoronusAnnotations?.isMode("marker") && state.current.kind === "map") {
          if (state.arrowDraft) {
            state.arrowDraft = null;
            requestDraw();
          }
          const point = eventPoint(event);
          const marker = window.KoronusAnnotations?.hitMarker?.(currentMapKey(), point.x, point.y);
          if (marker) {
            openMapContextMenu(event.clientX, event.clientY, point, { type: "marker", marker });
            return;
          }
          // 手绘箭头是玩家自己画的东西，压在点位上也应该优先能删。
          const arrow = window.KoronusAnnotations?.hitArrow?.(currentMapKey(), point.x, point.y);
          if (arrow) {
            openMapContextMenu(event.clientX, event.clientY, point, { type: "arrow", arrow });
            return;
          }
          const node = hitTest(point);
          if (node) {
            const ids = node.type === "enemyCluster" && Array.isArray(node.nodes)
              ? node.nodes.map((item) => item.id)
              : [node.id];
            openMapContextMenu(event.clientX, event.clientY, point, { type: "node", node, ids });
            return;
          }
          // Empty ground still opens the placement menu, so the right button
          // never silently does nothing in marker mode.
          openMapContextMenu(event.clientX, event.clientY, point);
          return;
        }
        closeMapContextMenu();
        closeDoorPopover();
        if (state.selected) {
          closeDetail();
          return;
        }
        const popover = document.getElementById("koronusAnnotationPopover");
        if (popover && !popover.hidden) {
          popover.hidden = true;
          return;
        }
        goBack();
      });
    }
    // Any click outside the placement menu dismisses it.
    document.addEventListener("pointerdown", (event) => {
      if (!dom.contextMenu || dom.contextMenu.hidden) return;
      if (!dom.contextMenu.contains(event.target)) closeMapContextMenu();
    }, true);
    document.addEventListener("pointerdown", (event) => {
      if (!dom.filterPopover || dom.filterPopover.hidden) return;
      if (!dom.filterAnchor?.contains(event.target)) setLocationFilterPopover(false);
    }, true);
    if (dom.doorPopoverClose) dom.doorPopoverClose.addEventListener("click", closeDoorPopover);
    window.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      if (state.sceneRouteIsolated != null) {
        setSceneRouteIsolation(null);
        return;
      }
      if (dom.contextMenu && !dom.contextMenu.hidden) closeMapContextMenu();
      if (dom.doorPopover && !dom.doorPopover.hidden) closeDoorPopover();
      if (dom.filterPopover && !dom.filterPopover.hidden) setLocationFilterPopover(false);
    });
    window.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("resize", resizeCanvas);
    window.addEventListener("resize", () => {
      if (dom.filterPopover && !dom.filterPopover.hidden) positionLocationFilterPopover();
    });
    window.addEventListener("resize", liftDetailPanelAboveToolbar);
    window.addEventListener("koronus:location-language", onLanguage);
    window.addEventListener("koronus:text-changed", () => {
      if (!state.open) return;
      renderHeader();
      if (state.selected) renderDetail();
      if (state.equipmentItem) openEquipment(state.equipmentItem, state.selected);
      requestDraw();
    });
    window.addEventListener("koronus:text-mode", renderHeader);
    window.addEventListener("koronus:annotation-mode", renderHeader);
    window.addEventListener("koronus:annotations-changed", requestDraw);
    window.addEventListener("koronus:favorites-changed", () => {
      if (!state.open) return;
      renderHeader();
      if (state.selected) renderDetail();
      equipmentWindows.forEach((windowEntry) => {
        updateFavoriteButton(windowEntry.els.favorite, `item:${itemKey(windowEntry.item)}`);
      });
    });
    if (typeof ResizeObserver === "function" && dom.stage) {
      resizeObserver = new ResizeObserver(resizeCanvas);
      resizeObserver.observe(dom.stage);
    }
  }

  function initialize() {
    if (initialized) return;
    initialized = true;
    const ids = {
      view: "locationView",
      stage: "locationStage",
      canvas: "locationCanvas",
      back: "locationBack",
      backLabel: "locationBackLabel",
      title: "locationTitle",
      titleNote: "locationTitleNote",
      hoverNote: "locationHoverNote",
      eyebrow: "locationEyebrow",
      meta: "locationMeta",
      panel: "locationPanel",
      closeDetail: "locationCloseDetail",
      detailName: "locationDetailName",
      detailCount: "locationDetailCount",
      detailEyebrow: "locationDetailEyebrow",
      detailTags: "locationDetailTags",
      detailBody: "locationDetailBody",
      zoomIn: "locationZoomIn",
      zoomOut: "locationZoomOut",
      fitButton: "locationFitButton",
      scaleReadout: "locationScaleReadout",
      hint: "locationHint",
      loading: "locationLoading",
      loadingTitle: "locationLoadingTitle",
      toast: "locationToast",
      contextMenu: "mapContextMenu",
      doorPopover: "doorPopover",
      doorPopoverClose: "doorPopoverClose",
      doorPopoverEyebrow: "doorPopoverEyebrow",
    doorPopoverTitle: "doorPopoverTitle",
      doorPopoverSub: "doorPopoverSub",
      doorPopoverNote: "doorPopoverNote",
      doorPopoverBody: "doorPopoverBody",
      listControls: "locationListControls",
      cachePane: "locationCachePane",
      cacheList: "locationCacheList",
      navList: "locationNavList",
      split: "locationSplit",
      listCount: "locationListCount",
      loadingEyebrow: "locationLoadingEyebrow",
      search: "locationSearch",
      kinds: "locationKinds",
      banterFilter: "locationBanterFilter",
      banterCompanion: "locationBanterCompanion",
      sidebarResizer: "locationSidebarResizer",
      favorite: "locationFavorite",
      annotate: "locationAnnotate",
      favoriteMap: "locationFavoriteMap",
      markerToggle: "locationMarkerToggle",
      storyLayer: "locationStoryLayer",
      storyLayerLabel: "locationStoryLayerLabel",
      filterAnchor: "locationFilterAnchor",
      filterToggle: "locationFilterToggle",
      filterLabel: "locationFilterLabel",
      filterPopover: "locationFilterPopover",
      difficulty: "locationDifficulty",
      difficultyRange: "locationDifficultyRange",
      difficultyName: "locationDifficultyName",
      difficultyLabel: "locationDifficultyLabel",
      difficultyHint: "locationDifficultyHint",
      difficultyMods: "locationDifficultyMods",
      editText: "locationEditTextButton",
      mapChoice: "mapChoice",
      mapChoiceTitle: "mapChoiceTitle",
      mapChoiceEyebrow: "mapChoiceEyebrow",
      mapChoiceList: "mapChoiceList",
      mapChoiceClose: "mapChoiceClose",
      equipmentModal: "equipmentModal",
      equipmentName: "equipmentName",
      equipmentTags: "equipmentTags",
      equipmentBody: "equipmentBody",
      equipmentSubtitle: "equipmentSubtitle",
      equipmentPortrait: "equipmentPortrait",
      equipmentPrimary: "equipmentPrimary",
      equipmentMetrics: "equipmentMetrics",
      equipmentAttacks: "equipmentAttacks",
      equipmentOrigins: "equipmentOrigins",
      equipmentClose: "equipmentClose",
      equipmentFavorite: "equipmentFavorite",
      equipmentAnnotate: "equipmentAnnotate",
    };
    dom = {};
    Object.entries(ids).forEach(([name, id]) => {
      dom[name] = document.getElementById(id);
    });
    dom.sidebar = document.querySelector(".location-sidebar");
    initSidebarSplit();
    bindTitleNote();
    dom.languageControl = document.querySelector(".location-language");
    dom.zoomToolbar = document.querySelector(".location-zoom");
    if (!dom.view || !dom.stage || !dom.canvas) {
      dom = null;
      return;
    }
    // 脚印路线改走 SVG 界面层；canvas 降级绘制默认关闭。
    state.sceneRouteUI = true;
    if (dom.closeDetail) dom.closeDetail.setAttribute("aria-label", t("closeDetail"));
    if (dom.equipmentClose) dom.equipmentClose.setAttribute("aria-label", t("closeEquipment"));
    bindEvents();
    initNavSourceBinding();
    const initial = pendingOpen || parseHash();
    pendingOpen = null;
    if (initial) openNow(initial);
  }

  function chooseMaps(items, language, anchor) {
    if (language === "zh" || language === "en") state.language = language;
    const links = (Array.isArray(items) ? items : []).map((item) => {
      if (typeof item === "string" || typeof item === "number") {
        const map = findMap(item);
        return map ? { mapId: map.id, name: map.entryLabel || map.name, variantIndex: map.variantIndex } : null;
      }
      return item;
    }).filter((item) => item && findMap(item.mapId));
    openMapChoices(links, anchor);
  }

  function openStory(id, language) {
    const story = findStory(id);
    // DLC1 is a standalone entry: it must land directly on its own index map,
    // not on a one-card story chooser.
    if (story && story.directMap && story.mapId) {
      return open({ kind: "map", id: story.mapId, language });
    }
    return open({ kind: "story", id, language });
  }

  // Two different places (莱卡德 星港 / 落脚港 甲板) render their lists into the
  // very same DOM shell, so an unlabeled element must never be described by its
  // DOM path alone: text-editor prefixes auto keys with this scope.
  window.KoronusTextScope = () => (state.open && state.current
    ? `${state.current.kind}:${state.current.id}`
    : "");

  // 星系资源汇总要用同一份（数据文件 + 本机手填）奖励记录。
  window.KoronusInvestigationRecord = (node) => investigationRecord(node);

  window.KoronusLocation = {
    open,
    close,
    // 右侧星系详情面板搬进/搬出地点视图后，可视区域变了，需要重新适配一次，
    // 否则地图会按旧的可用宽度居中（进来时看起来整体右移）。
    refit: () => {
      if (!state.open || !state.current || state.hasInteracted) return;
      fitView();
    },
    closeEquipment,
    closeTopOverlay,
    chooseMaps,
    openStory,
    // 侧边栏搜索命中「剧情赠予」的物品时，打开对应地图并选中那位 NPC。
    focusNode: (mapId, nodeId) => {
      open({ kind: "map", id: mapId });
      const entry = state.current && state.current.entry;
      if (!entry) return false;
      const node = mapNodesOf(entry).find((item) => item.id === nodeId);
      if (!node) return false;
      selectNode(node);
      return true;
    },
    npcGifts: (node) => npcGiftList(node),
    // Read-only probe: 成就奖杯当前画在屏幕的哪个位置（自测用）。
    _trophies: () => {
      const entry = state.current && state.current.entry;
      if (!entry || !window.KoronusAchievementTrophies) return [];
      if (state.kinds.achievement === false) return [];
      return window.KoronusAchievementTrophies.debugSlots(trophyOptions(entry));
    },
    openEquipment: openEquipmentById,
    showItemTooltip,
    hideItemTooltip,
    enrichItem,
    catalogOf,
    // 商人卡片复用同一套原生分类标签，避免两处各写一份规则。
    equipmentTags: (item) => equipmentClassTags(enrichItem(item)),
    // Read-only probe used by the browser self-test.  It recomputes from the
    // live view instead of reading the draw cache, so an assertion can never
    // pass (or fail) on a stale frame.  Not used by the UI.
    // Read-only probe: the door markers as the UI actually places them (after
    // the coincident-marker fan-out), used by the browser self-test.
    _doors: () => {
      const entry = state.current && state.current.entry;
      if (!entry) return [];
      pinLayoutFor(entry);
      return mapNodesOf(entry).filter((node) => node.type === "door")
        .map((node) => {
          const point = pinPoint(node);
          return { id: node.id, px: node.px, py: node.py,
                   sx: point.x, sy: point.y,
                   name: node.name, targetPartName: node.targetPartName };
        });
    },
    // Every drawn pin with the position it was actually laid out at, so a probe
    // can prove that coincident natives no longer collapse into one marker.
    _pins: () => {
      const entry = state.current && state.current.entry;
      if (!entry) return [];
      pinLayoutFor(entry);
      return mapNodesOf(entry)
        .filter((node) => nodeVisibleOnMap(node) && finiteNumber(node.px) && finiteNumber(node.py))
        .map((node) => {
          const point = pinPoint(node);
          return { id: node.id, type: node.type, px: node.px, py: node.py,
                   sx: point.x, sy: point.y };
        });
    },
    // 门到门连线层：给出本图所有连线与当前悬停的那条，便于外部验证。
    _links: () => ({
      count: CONNECTOR.list.length,
      legend: CONNECTOR.legend || null,
      hovered: CONNECTOR.hovered ? CONNECTOR.hovered.id : null,
      rows: CONNECTOR.list.map((row) => ({
        id: row.id,
        from: row.link.from.id,
        to: row.link.to.id,
        step: row.link.step,
        route: row.link.route,
        color: row.link.color,
        points: row.samples.map((point) => [Math.round(point.x), Math.round(point.y)]),
      })),
    }),
    _view: () => ({
      scale: state.scale,
      offsetX: state.offsetX,
      offsetY: state.offsetY,
      animating: Boolean(state.cameraAnimation),
    }),
    _selectionRing: () => Boolean(hasAnimatedSelection()),
    _storyArrows: () => (Array.isArray(state.storyArrows) ? state.storyArrows : []).map((arrow) => ({
      from: { x: arrow.from.x, y: arrow.from.y },
      to: { x: arrow.to.x, y: arrow.to.y },
      nodeId: arrow.node && arrow.node.id,
      key: `${Math.round(arrow.from.x)},${Math.round(arrow.from.y)}->${arrow.node && arrow.node.id}`,
    })),
    _bubbles: () => {
      const entry = state.current && state.current.entry;
      if (!entry) return [];      const points = new Map();
      for (const node of mapNodesOf(entry)) {
        if (node.type !== "enemy" || !nodeVisibleOnMap(node)) continue;
        if (!finiteNumber(node.px) || !finiteNumber(node.py)) continue;
        points.set(node, screenPoint(node));
      }
      const nodes = Array.from(points.keys());
      const groups = enemyBubbleGroups(nodes, (node) => points.get(node));
      for (const group of groups) {
        if (group.bubble) {
          let sx = 0;
          let sy = 0;
          for (const node of group.nodes) {
            const point = points.get(node);
            sx += point.x;
            sy += point.y;
          }
          group.point = { x: sx / group.nodes.length, y: sy / group.nodes.length };
        }
      }
      return groups.map((group) => ({
        label: group.label,
        bubble: group.bubble,
        count: group.nodes.length,
        waveTotal: group.waveTotal || group.nodes.length,
        point: group.point || null,
      }));
    },
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initialize, { once: true });
  else initialize();
})();

