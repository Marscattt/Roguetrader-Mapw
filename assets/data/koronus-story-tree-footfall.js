/* 怒焰星系 · 落脚港「阴影区」剧情分支树。
   第一层按进港身份拆：隐姓埋名 / 公开身份；之后才是阴影区入口与隔离区解锁。
   内容依据：blueprints_RT.json 的 FootfallSlumsMultiEntranceEntry、FootFallDock_FirstVisit_*、
   Doomed_c2_quest 及其目标、LockDown 状态组（LDLift_WIP / LDLifted / LDisOverBecauseOf*）、
   FF_Servoskull_Unlock_Elevator，以及 zhCN 本地化原文。 */
window.KORONUS_STORY_TREES_FOOTFALL = [{
  "meta": {
    "id": "footfall-slums-shadow",
    "sequence": 1,
    "title": { "zh": "剧情 1 · 阴影区：剧情分支树", "en": "Story 1 · Shadow Quarters" },
    "subtitle": { "zh": "怒焰星系 · 落脚港 · 身份 → 入口 → 隔离区解锁", "en": "Furibundus / Footfall: identity, entry, quarantine" },
    "systemId": "furibundus",
    "mapIds": ["footfall-slums"],
    "questId": "Doomed_c2_quest",
    "generatedFrom": "assets/data/.footfall-cache/blueprints_RT.json",
    "sources": {
      "quests": ["Doomed_c2_quest", "ResolveAgriworldCrisis_quest"],
      "blueprints": [
        "FootfallSlumsMultiEntranceEntry",
        "FootFallDock_FirstVisit_Preset",
        "FootFallDock_FirstVisit_Public_Preset",
        "FootFallDock_Default_Preset",
        "PirateFuneral_Start",
        "MutantsLair_Slums"
      ],
      "etudes": [
        "PlayerEntersFootfallIncognito",
        "PlayerAnnouncedTheodoraDead",
        "Footfall_Dock_CivilianState",
        "Chapter04",
        "LDActive",
        "LDLift_WIP",
        "LDLifted",
        "LDisOverBecauseOfRT",
        "LDisOverBecauseOfYanus",
        "FF_Servoskull_Unlock_Elevator",
        "MutantsAreDealtWith",
        "SurvivorsAreFound"
      ]
    },
    "note": {
      "zh": "第一层只拆进港身份（隐姓埋名 / 公开身份）。阴影区这个目的地本身在首访期间不显示：两个首访预设都不开启 Footfall_Dock_CivilianState，只有常态载入才开。隔离区不是钥匙门，是「路障物件 + 地雷」的封锁状态：自批许可后进入清障中（LDLift_WIP），要亚空间旅行 1 次、旅行结束才撤障（LDLifted）；另有电梯、推主线、硬闯三条旁路。"
    },
    "legend": {
      "start": { "zh": "起始", "en": "Start" },
      "step": { "zh": "剧情节点", "en": "Step" },
      "branch": { "zh": "选择", "en": "Branch" },
      "outcome": { "zh": "结果", "en": "Outcome" },
      "end": { "zh": "收束", "en": "End" }
    },
    "ui": {
      "requiresLabel": { "zh": "前提", "en": "Requires" },
      "modeZh": { "zh": "中文", "en": "中文" },
      "modeEn": { "zh": "English", "en": "English" },
      "modeBoth": { "zh": "双语对照", "en": "Side by side" },
      "fit": { "zh": "适应窗口", "en": "Fit" },
      "linkMode": { "zh": "连线模式", "en": "Edit links" },
      "linkHint": { "zh": "点起点 → 点终点建立连线；再点同一对可删除", "en": "Click source → click target to link; click the same pair again to remove" },
      "reset": { "zh": "重置位置", "en": "Reset layout" }
    }
  },
  "nodes": [
    {
      "id": "start", "row": 0, "col": 1, "kind": "start",
      "label": { "zh": "第二章：旗舰抵达怒焰星系，落脚港首访。码头遇袭那一段过场决定你以什么身份进港——这一步走完，码头才转入常态。" },
      "requires": [],
      "effects": [
        { "zh": "首访期间，城市地图上没有「阴影区」这个目的地" },
        { "zh": "身份只在这一段可选，之后不再给你重选" }
      ],
      "links": ["incognito", "public"],
      "options": [
        { "label": { "zh": "隐姓埋名：以普通访客身份进港" }, "kind": "talk" },
        { "label": { "zh": "公开身份：亮明冯·瓦兰修斯领主身份进港" }, "kind": "talk" }
      ]
    },
    {
      "id": "incognito", "row": 1, "col": 0, "kind": "branch",
      "label": { "zh": "隐姓埋名：以普通访客身份进港，不公开西奥多拉已死。" },
      "requires": [],
      "effects": [
        { "zh": "总督不派护卫，也不公开你的身份；NPC 只当你是过客（煽动者还以为西奥多拉活着）" },
        { "zh": "出现隐姓埋名专属选项，例如“你怎么知道我是谁？”" },
        { "zh": "无法行使领主特权：葬礼上“宣布遗嘱无效、没收遗产”那条选项要求「已宣布西奥多拉死讯」，隐姓埋名时不会出现" },
        { "zh": "该状态在码头首访预设里收束，之后按常规身份继续；选择界面会提示“你以后恐怕不会再有隐姓埋名的机会了”" }
      ],
      "links": ["docks_ready"],
      "options": []
    },
    {
      "id": "public", "row": 1, "col": 2, "kind": "branch",
      "label": { "zh": "公开身份：不以隐姓埋名方式进港，之后在主线里当众宣布西奥多拉死讯。" },
      "requires": [],
      "effects": [
        { "zh": "总督派护卫，公开场合按领主规格接待" },
        { "zh": "正式访问线：“没人敢违抗你的命令”，可直接干预本地事务" },
        { "zh": "宣布死讯（PlayerAnnouncedTheodoraDead）后，葬礼上可用领主权力宣布遗嘱无效、没收遗产" },
        { "zh": "部分 NPC 对话与态度直接改写，不再被当成普通访客" }
      ],
      "links": ["docks_ready"],
      "options": []
    },
    {
      "id": "docks_ready", "row": 2, "col": 1, "kind": "step",
      "label": { "zh": "首访过场结束，码头转入平民常态（Footfall_Dock_CivilianState 开启）。城市地图这时才列出「阴影区」。" },
      "requires": [
        { "zh": "首访过场走完，码头以常态重新载入" }
      ],
      "effects": [
        { "zh": "显示条件：第二章进行中、且第四章未开始" },
        { "zh": "当前不在阴影区、也不在食堂时，目的地才出现" },
        { "zh": "第四章起入口彻底消失" }
      ],
      "links": ["slums"],
      "options": []
    },
    {
      "id": "slums", "row": 3, "col": 1, "kind": "step",
      "label": { "zh": "进入阴影区：贫民区。南部街区因“石瘟”被封锁，路障加地雷，隔离区进不去。" },
      "requires": [],
      "effects": [
        { "zh": "主线「阴影至深之所」在这里接取" }
      ],
      "links": ["quest"],
      "options": []
    },
    {
      "id": "quest", "row": 4, "col": 2, "kind": "branch",
      "label": { "zh": "主线「阴影至深之所」第一步「评估状况」：找居民或总督打听，为什么整片南区被隔离。" },
      "requires": [],
      "effects": [
        { "zh": "总督给两条路：签发许可，或者主张等里面的人死光再消杀" },
        { "zh": "自批许可要等公用设备工人清障、拆雷" }
      ],
      "links": ["perm_liege", "perm_self", "perm_elevator", "perm_main", "perm_force", "wait"],
      "options": [
        { "label": { "zh": "向总督要许可" }, "kind": "talk" },
        { "label": { "zh": "以领主身份直接下令清路" }, "kind": "talk" },
        { "label": { "zh": "问领班有没有别的入口（电梯）" }, "kind": "talk" },
        { "label": { "zh": "先不管，去推「重塑世界之人」" }, "kind": "leave" },
        { "label": { "zh": "偷溜 / 硬闯进去" }, "kind": "kill" },
        { "label": { "zh": "听总督的：等里面死光再消杀" }, "kind": "leave" }
      ]
    },
    {
      "id": "perm_liege", "row": 5, "col": 0, "kind": "step",
      "label": { "zh": "总督许可：只有总督能签发进入隔离区的许可文件。" },
      "requires": [],
      "effects": [
        { "zh": "拿到许可后，撤障仍由公用设备工人执行" },
        { "zh": "正规手续，不改变后面调查的内容" }
      ],
      "links": ["zone"],
      "options": []
    },
    {
      "id": "perm_self", "row": 5, "col": 1, "kind": "branch",
      "label": { "zh": "自批许可：以行商浪人身份直接下令清路。" },
      "requires": [],
      "effects": [
        { "zh": "领班回答：“我们正在清障、拆地雷呢……好好等着吧。”" },
        { "zh": "此后进入“清障中”状态，站在门口等没用" },
        { "zh": "必须离开星系、完成一次亚空间跳跃再回来，路障才真正撤除（原生触发器：旅行 1 次，旅行结束后生效）" },
        { "zh": "撤障完成时同时清掉路障、放出感染匪徒" }
      ],
      "links": ["zone"],
      "options": []
    },
    {
      "id": "perm_elevator", "row": 5, "col": 3, "kind": "branch",
      "label": { "zh": "走电梯：领班手里有能启动电梯、直下感染区的办法。" },
      "requires": [],
      "effects": [
        { "zh": "对话选“你能启动电梯，进入感染区？交给你了！”" },
        { "zh": "不用等清障，绕过地面路障直接下去" },
        { "zh": "这条一旦开着，正门“我打算进入隔离区”的选项就不再出现" }
      ],
      "links": ["zone"],
      "options": []
    },
    {
      "id": "perm_main", "row": 5, "col": 4, "kind": "branch",
      "label": { "zh": "先不管：去推主线「重塑世界之人」（雅努斯）。" },
      "requires": [],
      "effects": [
        { "zh": "完成后回落脚港，领班台词变成：“隔离区好几天没活人了，我们正在拆路障、清地雷，准备一把火烧干净。”" },
        { "zh": "隔离区自行解封，但里面已经没有幸存者" }
      ],
      "links": ["zone"],
      "options": []
    },
    {
      "id": "perm_force", "row": 5, "col": 5, "kind": "branch",
      "label": { "zh": "偷溜 / 硬闯：不申请许可直接翻进去。" },
      "requires": [],
      "effects": [
        { "zh": "领班当场质问：“我们已经做好了彻底的隔离工作。”" },
        { "zh": "触发隔离区冲突，区域切成封锁线交火预设，直接开打" }
      ],
      "links": ["fight"],
      "options": []
    },
    {
      "id": "fight", "row": 6, "col": 5, "kind": "step",
      "label": { "zh": "封锁线交火：和工人/守卫打一场，之后仍要自己面对隔离区里的变种人。" },
      "requires": [],
      "effects": [],
      "links": ["zone"],
      "options": []
    },
    {
      "id": "wait", "row": 5, "col": 6, "kind": "outcome",
      "label": { "zh": "总督的消极方案：等最后一名受害者死光，再对南区做消杀。" },
      "requires": [],
      "effects": [
        { "zh": "任务目标转为「等待问题自行解决」" },
        { "zh": "不救人、也不查源头，隔离区以“烧干净”收场" },
        { "zh": "留下补记：“事到如今，阴影区发生的事情肯定已经结束了……”" }
      ],
      "links": [],
      "options": []
    },
    {
      "id": "zone", "row": 6, "col": 2, "kind": "step",
      "label": { "zh": "进入隔离区：目标「探索隔离区」。居民离奇死亡，当局怀疑石瘟或寄生虫。" },
      "requires": [],
      "effects": [
        { "zh": "南部街区处处是封锁痕迹，活人极少" },
        { "zh": "真正的源头在后街的变种人" }
      ],
      "links": ["survivors"],
      "options": []
    },
    {
      "id": "survivors", "row": 7, "col": 2, "kind": "branch",
      "label": { "zh": "隔离区里还有活人——救不救？" },
      "requires": [],
      "effects": [
        { "zh": "送药、送补给：记“你帮过他们”" },
        { "zh": "不管：记“这里还有人，但没人打算帮”" },
        { "zh": "两条都不影响主线推进" }
      ],
      "links": ["mutants"],
      "options": [
        { "label": { "zh": "送药、送补给" }, "kind": "talk" },
        { "label": { "zh": "不管，先查源头" }, "kind": "leave" }
      ]
    },
    {
      "id": "mutants", "row": 8, "col": 2, "kind": "step",
      "label": { "zh": "目标「解决变种人」：顺着线索切进变种人巢穴，清掉疫病源头。" },
      "requires": [],
      "effects": [
        { "zh": "战斗区域：变种人巢穴（阴影区之外的另一张图）" },
        { "zh": "清完源头，瘟疫不再扩散" }
      ],
      "links": ["report"],
      "options": []
    },
    {
      "id": "report", "row": 9, "col": 2, "kind": "step",
      "label": { "zh": "目标「和船员讨论新的情报」：源头已清除，公用设备工人三组可以开工。" },
      "requires": [],
      "effects": [
        { "zh": "回工头处复命，封锁线开始撤除" }
      ],
      "links": ["clear"],
      "options": []
    },
    {
      "id": "clear", "row": 10, "col": 2, "kind": "outcome",
      "label": { "zh": "封锁解除：疫情结束，所有入境限制取消。" },
      "requires": [],
      "effects": [
        { "zh": "原生台词：“阴影区爆发的瘟疫得到了控制，所有入境限制都取消了！”" },
        { "zh": "隔离区可以自由进出" }
      ],
      "links": ["ch4"],
      "options": []
    },
    {
      "id": "ch4", "row": 11, "col": 2, "kind": "end",
      "label": { "zh": "第四章：阴影区入口关闭，之后只剩被毁 / 多年后的变体。" },
      "requires": [
        { "zh": "Chapter04 已开始" }
      ],
      "effects": [
        { "zh": "入口条件里的 Chapter04 直接把目的地排掉" }
      ],
      "links": [],
      "options": []
    }
  ]
}];
