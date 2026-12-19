window.KORONUS_MAP_BOOKMARKS = {
  meta: {
    note: "手写书本标记层，独立于自动提取的地图数据；重新导出地图不会覆盖这里。",
    updated: "2026-12-17"
  },
  maps: {
    "voidship-officers-deck": [
      {
        id: "book-officers-deck-class-chest",
        name: { zh: "职业储藏箱" },
        px: 804.136,
        py: 772.544,
        bookMarker: true,
        bookMarkerLabel: { zh: "职业储藏箱" },
        bookMarkerScale: 1.12,
        itemGroups: [
        { label: { zh: "战士" }, items: [
          {"uuid": "5b25633243174fb4a89716c40759796b", "name": {"zh": "保养良好的战斧", "en": "Well-Maintained Axe"}, "equipmentType": {"zh": "武器", "en": "Weapon"}},
          {"uuid": "dc04a60ba1d346579b22b73fd6a3ea36", "name": {"zh": "盾牌", "en": "Shield"}, "equipmentType": {"zh": "盾牌", "en": "Shield"}},
        ] },
        { label: { zh: "特工" }, items: [
          {"uuid": "69748c23aa1c4adca0c27de877f4ab34", "name": {"zh": "保养良好的狙击步枪", "en": "Well-Maintained Sniper Rifle"}, "equipmentType": {"zh": "武器", "en": "Weapon"}},
        ] },
        { label: { zh: "军官" }, items: [
          {"uuid": "e48cf77df57149d3ad921460d7c15eee", "name": {"zh": "保养良好的短筒左轮手枪", "en": "Well-Maintained Stub Revolver"}, "equipmentType": {"zh": "武器", "en": "Weapon"}},
        ] },
        { label: { zh: "士兵" }, items: [
          {"uuid": "f25abdb26bff4108ac5aee678034fd0d", "name": {"zh": "保养良好的激光枪", "en": "Well-Maintained Lasgun"}, "equipmentType": {"zh": "武器", "en": "Weapon"}},
        ] },
        { label: { zh: "刀锋舞者" }, items: [
          {"uuid": "47325bfd0c614671a00c3eaed0f29002", "name": {"zh": "长剑 莱托比型", "en": "Sword Retobi-Pattern"}, "equipmentType": {"zh": "武器", "en": "Weapon"}},
        ] },
        { label: { zh: "狂信徒" }, items: [
          {"uuid": "33170608963441409d260ff82b74ae42", "name": {"zh": "能量锤", "en": "Power Maul"}, "equipmentType": {"zh": "武器", "en": "Weapon"}},
        ] },
        ],
        source: {
          kind: "native_scene",
          scene: "Bundles/voidshipofficersdeck_damaged_mechanics.scenes",
          object: "CorridorChestFighter / CorridorChestAdept / CorridorChestLeader / CorridorChestSolder / CorridorChestReaper / CorridorChestZealot",
          world: [82.221001, 1.027, -31.354]
        }
      }
    ],
    "footfall-slums": [
      {
        id: "book-slums-quarantine-lift",
        name: { zh: "隔离区升降梯（阴影区）" },
        px: 623.1,
        py: 896.4,
        bookMarker: true,
        bookMarkerLabel: { zh: "隔离区升降梯" },
        bookMarkerScale: 1.12,
        note: {
          zh: "位置：阴影区最深处的大房间。升降平台世界坐标 (-10.06, 31.45, 197.3)，投影到本地图是 px 623 / py 896；平台东南侧贴墙的沉思者面板就是“启动电梯”交互（px 641 / py 916）。坐上去是上层隔离区（下层 y≈14.9，上层 y≈31.5），梯口旁边就是 DogfindMutantsLair 触发区，往上走即变异人出没的隔离区。丨开启方式：电梯没有道具锁。面板组件 InteractionSkillCheckSettings 里 Skill=52（逻辑）、Difficulty=Normal、Condition 为空；因为 Difficulty 不是 Custom，Settings 里的 DC 字段被忽略，真实难度走 SkillCheckRoot 的区域 CR 表——FootfallSlums 的 CR=19，Normal 档查表值 0，等于拿角色逻辑值直接对抗 d100（逻辑 50 就是 50% 成功率，不额外加减）。丨通过后播放过场 Slums_ElevatorIsActivated_CS（5 条指令 8fb41be2 / 2dc1373b / 4ac07a9b / 86d94510 / 6566b31b）：拆掉 UpperElevatorObstacles 与 LowerElevatorObstacles 的封锁围栏、禁用这块面板、并隐藏 ServoskullElevatorHack。之后用同一 px/py 的“向上 / 向下”交互乘梯（这两个交互 Condition 也是空的）。丨上去之后能不能进隔离区：能，但梯口有一道栏杆。`UpperElevatorObstacles` 的 ReferenceThinFence 摆在 x≈-8.1 / y31.26 / z199.1，正好卡在平台（x≈-10）和隔离区地面（x≥-8，高度 31.3）之间——它就是电梯闸门，只有上面那条过场会把它拆掉；没拆的话你只会站在平台上被挡住。拆掉后往东走出去就是隔离区那层，梯口紧挨着 `DogfindMutantsLair` 触发区，再往东（x≈53 / z≈187）是 `MutantAmbush` 的变异人。另外这层不是独立场景：整张图的导航网格是连起来的（高度从 14.4 的阴影区经坡道连续升到 31.3 的隔离区，BFS 从阴影区主体能直接走到变异人那 83 个格子），所以电梯属于捷径，不是唯一入口。丨“监察官颅骨”不是一件背包道具：中文里“监察官”是 DLC2 新职业 Master 的译名（Master_CareerPath 的中文名就是“监察官”，索罗蒙 Solomorne 也是这条职业线），它的宠物就是“伺服头骨集群”（Master_ServoskullSwarm_PetUnit）。所以攻略说的“要监察官颅骨”其实是指“带监察官职业的伺服头骨群过去”。丨这条宠物路线：带伺服头骨集群走到 15 米内会触发 Servoskull_interaction 反应并开对话 FF_Servoskull_Open_Elevator_dialogue，选“你能启动电梯？交给你了”会启动 etude FF_Servoskull_Unlock_Elevator。但该 etude 本体没有任何动作，全库只有几个对话应答引用它，场景和过场里都没有引用——也就是说它只落一个标记，真正拆围栏的还是面板检定后那条过场。想稳开就自己过逻辑检定；没有宠物也能开。",
          en: "Location: the deep room at the far end of the Shadow Quarters. The lift platform is at world (-10.06, 31.45, 197.3) => px 623 / py 896; the cogitator panel on the south wall (px 641 / py 916) is the 'Activate the elevator' interaction. It leads up to the quarantine tier. Opening it needs no item: Skill=52 (Logic), Difficulty=Normal, empty Condition. Actual DC comes from SkillCheckRoot's area-CR table (FootfallSlums CR=19 => Normal entry 0), i.e. a straight Logic-vs-d100 check. Success plays Slums_ElevatorIsActivated_CS, which removes the Upper/LowerElevatorObstacles fences, disables the panel and hides ServoskullElevatorHack. 'Proctor's skull' is not an inventory item: 'Proctor/Overseer' (监察官) is the Chinese name of the DLC2 Master career, whose pet is the servo-skull swarm. That pet only offers FF_Servoskull_Open_Elevator_dialogue and sets etude FF_Servoskull_Unlock_Elevator - a flag with no actions, referenced by no scene or cutscene, so the fence removal still comes from the panel check's cutscene."
        },
        source: {
          kind: "native_scene",
          scene: "Bundles/footfallslums_mechanics.scenes",
          object: "FootfallSlumsElevator",
          world: [-10.06, 31.45, 197.3]
        }
      }
    ],
    "landing-76d32b4fa6cb": [
      {
        id: "book-kiava-cargo-code",
        name: { zh: "货运电梯密码（烈焰之子号）" },
        px: 632.99,
        py: 154.77,
        bookMarker: true,
        bookMarkerLabel: { zh: "货运电梯密码" },
        bookMarkerScale: 1.12,
        guide: {
          title: { zh: "拿法" },
          intro: { zh: "这台“电子卫士”要的是“烈焰之子”号残骸事件里的家族金库密码，不在基亚瓦伽马本地。" },
          steps: [
            { zh: "到星图上的阿加索斯—阿基狄斯星系，进入“烈焰之子”号残骸的书籍事件。" },
            { zh: "三支探索队里，选“领导宋永和与他的部队，一起探索舰桥”。别选维修区或中层甲板。" },
            { zh: "到舰桥后，选“舰长大人冒着风险，观看了视讯记录”。会过一次20点意志检定，成功或失败都继续，不影响拿密码。" },
            { zh: "听完诺娃·冯·戴恩舰长的录音，拿到家族金库位置与访问密码，目标“基亚瓦伽马的藏匿处”点亮。" },
            { zh: "回基亚瓦伽马，在地图北部偏东、转过旋转桥后的货运电梯，平台右侧的沉思者互动，平台就会降下。" }
          ],
          warning: { zh: "如果当时没选舰桥小队，或在舰桥最后选择不冒险、砸掉沉思者，这一轮就拿不到。这里只是额外藏匿处，不影响海因里希任务和主线；不要和红门那台密码搞混。" },
          jump: {
            kind: "system",
            id: "agathus-archides-sys30",
            systemId: "agathus-archides-sys30",
            label: { zh: "回到星图，定位阿加索斯—阿基狄斯星系" }
          }
        },
        source: {
          kind: "native_scene",
          scene: "Bundles/forgeworld_mechanics.scenes",
          object: "Button8_Puzzle",
          world: [-70.911, 0.08, 35.685]
        }
      }
    ],
    "landing-02e31edd5905": [
      {
        id: "book-dargonus-boudoir-puzzle",
        name: { zh: "西奥多拉的密室：酒·书·乐谱解谜" },
        px: 719.0,
        py: 981.0,
        bookMarker: true,
        bookPuzzle: true,
        bookMarkerLabel: { zh: "西奥多拉的密室" },
        bookMarkerScale: 1.12,
        labelDy: -44,
        note: {
          zh: "位置：宫殿室内右下竖廊最尽头的小房间，落在整张图的最底缘。走到沙发前坐下就会触发过场 PlayerBuduarSit（对象 Interactions/Buduar/BuduarAction，世界坐标 -118.26, 56.58, 262.58），过场结束后进入对话 DargonusBoudoir_dialogue（c1d29f96d247456c8010aeacef4ad93e），整段解谜都在这一个对话里完成：酒桌 BuduarWine（世界 -118.08, 56.58, 259.80）、书架 BuduarBooks（-122.73, 57.53, 264.05）、墙上的视讯屏 BuduarPicture（-118.08, 58.58, 263.67）。丨酒、书、乐谱三样都选对之后，对话会描述墙边打开一个小隔间，给出“西奥多拉的第二个数据板”（TheodoraDataSlate2Dargonus_item），并完成目标 Obj3_DargonusCache“西奥多拉的第二个藏匿处”。丨三项各只能选一次，顺序不限；选 [离开] 会播放过场 BuduarOut（3cec71a1c45141a1b55fc109b977909b）。",
          en: "Location: the small room at the very end of the palace's lower-right corridor, on the bottom edge of the map. Sitting on the sofa starts cutscene PlayerBuduarSit (object Interactions/Buduar/BuduarAction, world -118.26, 56.58, 262.58), which opens DargonusBoudoir_dialogue (c1d29f96d247456c8010aeacef4ad93e). The whole puzzle runs inside that single dialogue: wine table BuduarWine (-118.08, 56.58, 259.80), bookshelf BuduarBooks (-122.73, 57.53, 264.05) and the wall pict-screen BuduarPicture (-118.08, 58.58, 263.67). After the correct wine, book and music choice, Cue_0047 opens a wall compartment and grants TheodoraDataSlate2Dargonus_item, completing objective Obj3_DargonusCache. Each of the three options can be used once, in any order; [Leave] plays cutscene BuduarOut."
        },
        guide: {
          title: { zh: "拿法" },
          intro: { zh: "房间在宫殿室内右下竖廊的最尽头。坐进沙发触发过场后，在同一个对话里把酒、书、乐谱各选对一次；三件都做过，墙上的暗格才会打开。" },
          steps: [
            { zh: "进宫殿室内右下竖廊最尽头的小房间，走到沙发前坐下，触发过场 PlayerBuduarSit。" },
            { zh: "选 [喝杯酒] → [倒一杯“纯净之火”]。若之前和伊迪拉聊过，她会提前告诉你西奥多拉最爱这支酒；读过西奥多拉的沉思者数据，书架上也会多一条“源力祷词”的线索。" },
            { zh: "选 [选一本书] → [选择《源力祷词》]。拿起书时书脊上的暗扣会“咔哒”一响；其余几本只是风味文本。" },
            { zh: "选 [切换音乐] → [选择《荣誉与责任交响曲，第二乐章》]。扬声器会突然爆响，随后音量恢复正常。" },
            { zh: "三步都选对后，墙边打开一个小隔间：拿走“西奥多拉的第二个数据板”，目标“西奥多拉的第二个藏匿处”完成。" }
          ],
          warning: { zh: "酒别选“宗师之血”：会直接拉响警报，宫殿守卫闯进来；“泰拉之恩”没有后续。选错不锁死，只是那个选项用掉一次，正确项仍可再选。" }
        },
        source: {
          kind: "native_scene",
          scene: "Bundles/roguetraderpalacepeaceful_indoordefaultmechanics_mechanics.scenes",
          object: "Interactions/Buduar/BuduarAction",
          world: [-118.26, 56.58, 262.58]
        }
      }
    ],
    "voidship-reliquary": [
      {
        id: "book-furia-1-f",
        name: { zh: "FURIA 解谜 · 第1步 F" },
        px: 365.6,
        py: 306.9,
        bookMarker: true,
        bookPuzzle: true,
        bookMarkerBadge: 1,
        bookMarkerBadgeScale: 1.05,
        bookMarkerLabel: { zh: "F" },
        bookMarkerScale: 1.15,
        guide: {
          title: { zh: "FURIA 五板顺序" },
          intro: { zh: "礼拜堂地面有五块字母板 F、U、R、I、A，按拼写顺序踩亮，点位按 1-5 编号标在地图上：F → U → R → I → A。需要至少 5 名队员，一人占一块板，按 1-5 的顺序踩。第 1 步的 F 在祭坛前偏左（世界坐标 -8.909, 56.03；场景对象 PushablePlatformF，触发区 ScriptZones/F）。" },
          steps: [
            { zh: "F：祭坛前偏左的中排板（px 366 / py 307）。" },
            { zh: "U：靠北一排的右侧板（px 751 / py 197）。" },
            { zh: "R：靠北一排的左侧板（px 247 / py 197）。" },
            { zh: "I：祭坛前偏右的中排板（px 610 / py 307）。" },
            { zh: "A：最南侧、台阶正中的板（px 489 / py 462）。" }
          ],
          warning: { zh: "别按左右位置踩：R 和 U 同一排，但 U 是第 2 步、R 是第 3 步。每块板都有 X_On / X_Off 两套视觉，踩对了才亮。解开后拿到“无尽怒火”。" }
        },
        source: {
          kind: "native_scene",
          scene: "Bundles/voidshipreliquary_mechanics.scenes",
          object: "PushablePlatformF",
          world: [-8.909, 3.329, 56.03]
        }
      },
      {
        id: "book-furia-2-u",
        name: { zh: "FURIA 解谜 · 第2步 U" },
        px: 751.4,
        py: 197.1,
        bookMarker: true,
        bookPuzzle: true,
        bookMarkerBadge: 2,
        bookMarkerBadgeScale: 1.05,
        questBadgeSide: "left",
        bookMarkerLabel: { zh: "U" },
        bookMarkerScale: 1.15,
        note: {
          zh: "第 2 步：踩 U 板（北排右侧，世界坐标 14.828, 62.78；对象 PushablePlatformU）。踩完往西走到同排左侧的 R。",
          en: "Step 2: press U, right side of the north row (world 14.828, 62.78; PushablePlatformU). Then walk west to R in the same row."
        },
        source: {
          kind: "native_scene",
          scene: "Bundles/voidshipreliquary_mechanics.scenes",
          object: "PushablePlatformU",
          world: [14.828, 2.815, 62.78]
        }
      },
      {
        id: "book-furia-3-r",
        name: { zh: "FURIA 解谜 · 第3步 R" },
        px: 246.8,
        py: 197.1,
        bookMarker: true,
        bookPuzzle: true,
        bookMarkerBadge: 3,
        bookMarkerBadgeScale: 1.05,
        bookMarkerLabel: { zh: "R" },
        bookMarkerScale: 1.15,
        note: {
          zh: "第 3 步：踩 R 板（北排左侧，世界坐标 -16.221, 62.78；对象 PushablePlatformR）。它和 U 在同一排，但它是第三个字母，别先踩。",
          en: "Step 3: press R, left side of the north row (world -16.221, 62.78; PushablePlatformR). Same row as U but it is the third letter."
        },
        source: {
          kind: "native_scene",
          scene: "Bundles/voidshipreliquary_mechanics.scenes",
          object: "PushablePlatformR",
          world: [-16.221, 2.819, 62.78]
        }
      },
      {
        id: "book-furia-4-i",
        name: { zh: "FURIA 解谜 · 第4步 I" },
        px: 609.7,
        py: 306.9,
        bookMarker: true,
        bookPuzzle: true,
        bookMarkerBadge: 4,
        bookMarkerBadgeScale: 1.05,
        bookMarkerLabel: { zh: "I" },
        bookMarkerScale: 1.15,
        note: {
          zh: "第 4 步：踩 I 板（中排偏右，世界坐标 6.109, 56.03；对象 PushablePlatformI）。踩完往南去台阶前的 A。",
          en: "Step 4: press I, middle row right of the aisle (world 6.109, 56.03; PushablePlatformI). Then go south to A."
        },
        source: {
          kind: "native_scene",
          scene: "Bundles/voidshipreliquary_mechanics.scenes",
          object: "PushablePlatformI",
          world: [6.109, 3.325, 56.03]
        }
      },
      {
        id: "book-furia-5-a",
        name: { zh: "FURIA 解谜 · 第5步 A" },
        px: 488.7,
        py: 461.5,
        bookMarker: true,
        bookPuzzle: true,
        bookMarkerBadge: 5,
        bookMarkerBadgeScale: 1.05,
        questBadgeSide: "left",
        bookMarkerLabel: { zh: "A" },
        bookMarkerScale: 1.15,
        note: {
          zh: "第 5 步：踩 A 板（最南侧、台阶正中，世界坐标 -1.336, 46.52；对象 PushablePlatformA）。这是最后一个字母，踩完五块板全亮即解开。",
          en: "Step 5: press A, southernmost plate in front of the steps (world -1.336, 46.52; PushablePlatformA). Last letter - all five lit solves it."
        },
        source: {
          kind: "native_scene",
          scene: "Bundles/voidshipreliquary_mechanics.scenes",
          object: "PushablePlatformA",
          world: [-1.336, 3.439, 46.52]
        }
      }
    ]
  }
};