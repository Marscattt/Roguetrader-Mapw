/* 怒焰星系 · 落脚港「海盗葬礼」攻略分支树（任务「黑帮集会」的葬礼幕）。
   写法：攻略向——线性略写、分岔与收益详写；不出现内部代号。
   两条主线：公开身份＝调查真相后裁决；隐姓埋名＋冒充菲迪奥＝被送进火葬炉灭口→下水道→仓库→回中庭开战，结局给 4 利润因子。 */
window.KORONUS_STORY_TREES_FUNERAL = [{
  "meta": {
    "id": "footfall-pirate-funeral",
    "sequence": 2,
    "title": { "zh": "剧情 2 · 海盗葬礼：两条路线怎么走", "en": "Story 2 · Pirate Funeral: Two Routes" },
    "subtitle": { "zh": "怒焰星系 · 落脚港中庭 · 黑帮集会（葬礼幕）", "en": "Furibundus / Footfall Atrium: the funeral" },
    "systemId": "furibundus",
    "mapIds": ["footfall-atrium"],
    "questId": "Underworld_c2_quest",
    "generatedFrom": "assets/data/.footfall-cache/blueprints_RT.json",
    "sources": {
      "quests": ["Underworld_c2_quest"],
      "dialogues": [
        "DeadPirate_Footfall_dialog",
        "AreYouFidelio_Footfall_dialog",
        "RealFidelio_Footfall_dialog",
        "YouDeadFidelio_Footfall_dialog"
      ],
      "etudes": [
        "PirateQuest_Inheritance2Kas",
        "PirateQuest_Inheritance2Daggen",
        "PirateQuest_Inheritance2Chaplain",
        "PirateQuest_Inheritance2RT",
        "PirateQuest_KilledAll",
        "PirateQuest_KilledFidelio",
        "FidelioScion_Adelia",
        "57_TheBurningHeritage_Achievement"
      ]
    },
    "note": {
      "zh": "一句话攻略：第二章进中庭火葬场，门口先分身份。公开身份＝查清菲迪奥是机仆，再裁决遗产；隐姓埋名＋承认自己是菲迪奥＝被文员骗进火葬炉灭口，炸地板掉进下水道，从仓库杀回中庭，结局拿 4 利润因子。火葬炉那条线只有冒充菲迪奥才会开。"
    },
    "legend": {
      "start": { "zh": "起点", "en": "Start" },
      "step": { "zh": "流程", "en": "Step" },
      "branch": { "zh": "分岔", "en": "Branch" },
      "outcome": { "zh": "结局", "en": "Outcome" },
      "end": { "zh": "收尾", "en": "End" },
      "points": { "zh": "可选", "en": "Optional" }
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
      "id": "start", "row": 0, "col": 2, "kind": "start",
      "label": { "zh": "起点：第二章，中庭火葬场" },
      "requires": [
        { "zh": "第二章进行中，走进中庭火葬场" }
      ],
      "effects": [
        { "zh": "棺材里是海盗“油罐”丹兹，阿贝拉德一眼认出" },
        { "zh": "收益：任务经验（「弄清发生了什么」）" }
      ],
      "links": ["gate"],
      "options": []
    },
    {
      "id": "gate", "row": 1, "col": 2, "kind": "branch",
      "label": { "zh": "第一层：你以什么身份进来" },
      "requires": [],
      "effects": [
        { "zh": "没公开西奥多拉的死讯 → 门口被当成菲迪奥，可冒充" },
        { "zh": "已公开 → 一进门就被认出是王朝特使的公开路线" }
      ],
      "links": ["incog", "public"],
      "options": []
    },
    {
      "id": "incog", "row": 2, "col": 0, "kind": "branch",
      "label": { "zh": "隐姓埋名：承认“我就是菲迪奥”" },
      "requires": [
        { "zh": "未公开西奥多拉的死讯" }
      ],
      "effects": [
        { "zh": "全场把你当继承人，态度恭敬" },
        { "zh": "代价：这条线查不到菲迪奥的真相，真机仆始终不现身" },
        { "zh": "回报：火葬炉、下水道两处秘密地点，结局 4 利润因子" }
      ],
      "links": ["clerk"],
      "options": [
        { "label": { "zh": "[配合]“没错，我就是菲迪奥。”" }, "kind": "talk" }
      ]
    },
    {
      "id": "public", "row": 2, "col": 4, "kind": "step",
      "label": { "zh": "公开身份：被认成特使" },
      "requires": [
        { "zh": "已公开西奥多拉的死讯" }
      ],
      "effects": [
        { "zh": "主持人改口，葬礼照常进行，没有冒充戏" },
        { "zh": "能正常调查，最后以领主身份裁决遗产" }
      ],
      "links": ["truth"],
      "options": []
    },
    {
      "id": "clerk", "row": 3, "col": 0, "kind": "step",
      "label": { "zh": "文员委托：去火葬炉取货" },
      "requires": [],
      "effects": [
        { "zh": "棺材北面的门，先拆门上的陷阱再进" },
        { "zh": "内政部文员开价：把炉子里那箱值钱货拿出来，分你一半，还给你伪造菲迪奥的文件" },
        { "zh": "只有冒充线才有这一步" }
      ],
      "links": ["trap"],
      "options": []
    },
    {
      "id": "trap", "row": 4, "col": 0, "kind": "branch",
      "label": { "zh": "陷阱：炉门锁死，喷火" },
      "requires": [],
      "effects": [
        { "zh": "箱子是空的，炉门在背后关死，喷口开始喷火" },
        { "zh": "解法：拿枪打脚下地砖，炸开一个洞" },
        { "zh": "别在原地磨，几秒内就得开洞" }
      ],
      "links": ["sewer"],
      "options": []
    },
    {
      "id": "sewer", "row": 5, "col": 0, "kind": "points",
      "label": { "zh": "下水道：搜刮＋找路" },
      "requires": [],
      "effects": [
        { "zh": "流浪汉帮你扑灭身上的火，问路他会指方向；可以给钱，也可以直接杀" },
        { "zh": "搜遍角落开所有箱子——黄铜指虎在这里，近战角色很好用" },
        { "zh": "跨污水渠要过一次运动判定，失败掉血" },
        { "zh": "扳出口的闸杆要淌过污物，别嫌脏" }
      ],
      "links": ["warehouse"],
      "options": []
    },
    {
      "id": "warehouse", "row": 6, "col": 0, "kind": "branch",
      "label": { "zh": "仓库：文员翻脸，七人埋伏" },
      "requires": [],
      "effects": [
        { "zh": "出下水道落在仓库，文员带人堵门" },
        { "zh": "选什么都要打，对面七个人" },
        { "zh": "打赢搜身，然后回中庭" }
      ],
      "links": ["atriumFight"],
      "options": []
    },
    {
      "id": "atriumFight", "row": 7, "col": 0, "kind": "branch",
      "label": { "zh": "回中庭：葬礼现场十四人开战" },
      "requires": [],
      "effects": [
        { "zh": "客人发现你没死，干脆撕破脸" },
        { "zh": "目标「让他们付出代价」——这一战只在冒充线出现" },
        { "zh": "打完才能坐下来谈遗产" }
      ],
      "links": ["lootPF"],
      "options": []
    },
    {
      "id": "lootPF", "row": 8, "col": 0, "kind": "outcome",
      "label": { "zh": "结局：以菲迪奥身份继承" },
      "requires": [],
      "effects": [
        { "zh": "牧师把丹兹的财产契约全部转交给你" },
        { "zh": "收益：+4 利润因子——这就是这条线最实在的回报" },
        { "zh": "另加两处秘密地点（火葬场、下水道）的箱子与战斗经验" },
        { "zh": "不给成就；成就只在把遗产给孙女那条线" }
      ],
      "links": ["tail"],
      "options": []
    },
    {
      "id": "truth", "row": 3, "col": 4, "kind": "step",
      "label": { "zh": "调查：真菲迪奥是台机仆" },
      "requires": [],
      "effects": [
        { "zh": "顺序随意：看遗体、翻悼念册、问牧师、找阿德莉娅、卡斯、达根" },
        { "zh": "对达根旁边的仆人说出「忏悔」，它承认自己是菲迪奥——十二年前用刺杀丹兹的女人的身体做的机仆" },
        { "zh": "文员翻法典定不了归属，牧师提议由行商浪人裁决" }
      ],
      "links": ["judge"],
      "options": []
    },
    {
      "id": "judge", "row": 4, "col": 4, "kind": "branch",
      "label": { "zh": "裁决：八种去向，只有两种给利润因子" },
      "requires": [],
      "effects": [
        { "zh": "① 自认菲迪奥、独吞 → +4 利润因子（公开身份下选它很牵强）" },
        { "zh": "② 按血缘给儿子卡斯 → 无额外收益" },
        { "zh": "③ 给大副达根 → 无额外收益" },
        { "zh": "④ 给孙女阿德莉娅 → 成就「燃烧的遗产」，唯一给成就的选法" },
        { "zh": "⑤ 让给牧师处置 → 无额外收益" },
        { "zh": "⑥ 宣布遗嘱无效、全部没收 → +4 利润因子；要求已公开死讯，隐姓埋名时这条不成立" },
        { "zh": "⑦ 杀掉菲迪奥 → 无收益，剧情收场" },
        { "zh": "⑧ 把在场海盗全杀 → 直接进战斗，场上有塌陷陷阱，全灭后搜刮" }
      ],
      "links": ["pubEnd"],
      "options": []
    },
    {
      "id": "pubEnd", "row": 5, "col": 4, "kind": "end",
      "label": { "zh": "收尾：公开路线结算" },
      "requires": [],
      "effects": [
        { "zh": "葬礼散场，落脚港知道贝拉多原来是海盗" },
        { "zh": "固定：任务经验；二选一拿 4 利润因子（自认或没收）" },
        { "zh": "火葬炉取货、下水道、仓库七人战、中庭十四人战——这些只在冒充线" }
      ],
      "links": ["tail"],
      "options": []
    },
    {
      "id": "tail", "row": 9, "col": 2, "kind": "end",
      "label": { "zh": "总结：两条线怎么选" },
      "requires": [],
      "effects": [
        { "zh": "要真相和成就 → 公开身份，给阿德莉娅" },
        { "zh": "要利润因子和额外战斗 → 隐姓埋名冒充菲迪奥，走火葬炉—下水道—仓库—中庭" },
        { "zh": "两条线互斥：进了冒充线就查不到机仆真相" }
      ],
      "links": [],
      "options": []
    }
  ]
}];
