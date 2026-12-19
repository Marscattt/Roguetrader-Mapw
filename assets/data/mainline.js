/* 主线 · 主角与诺莫斯：泳道数据
   泳道：neutral（三系均未到三级）/ faith（教条）/ center（主角·自由）/ heresy（异端）/ nomos（诺莫斯·投星神） */
window.MAINLINE_DATA = {
  title: "主线 · 主角与诺莫斯",
  lanes: [
    { id: "neutral", name: "中立", en: "No conviction ≥ 3", color: "#8f9a9a" },
    { id: "faith", name: "教条", en: "Dogmatic", color: "#d9b46a" },
    { id: "center", name: "主角 · 自由", en: "Iconoclast", color: "#82e7ff" },
    { id: "heresy", name: "异端", en: "Heretical", color: "#d1788f" },
    { id: "nomos", name: "诺莫斯 · 投星神", en: "Nomos / Betrayal", color: "#f092c4" }
  ],
  bands: [
    { id: "c0", name: "序章", sub: "继承 · 血与授权仓", note: "你的血同时唤醒了舰船机魂" },
    { id: "c1", name: "第一章", sub: "赖卡德·米诺里斯", note: "第一批大额主义点" },
    { id: "c2", name: "第二章", sub: "加努斯 / 基亚瓦伽马", note: "诺莫斯第一次开口" },
    { id: "c3", name: "第三章", sub: "科摩罗 / 加冕", note: "给诺莫斯定调" },
    { id: "c4", name: "第四章", sub: "追猎卡扎尔 · 揭示", note: "诺莫斯要一个身体" },
    { id: "c5", name: "第五章", sub: "荒垄碑碣 · 星神", note: "终局四选一" },
    { id: "end", name: "终局", sub: "结局幻灯片", note: "主义定文本，选择定星神" }
  ],
  glossary: [
    { code: "FaithSoulMark", cn: "教条魂印", role: "教条线等级 1–5，阈值 15/45/200/300/500；200 分锁线。" },
    { code: "HopeSoulMark", cn: "自由魂印", role: "自由线等级 1–5，同上阈值。" },
    { code: "CorruptionSoulMark", cn: "异端魂印", role: "异端线等级 1–5，同上阈值。" },
    { code: "Final_Player_Faith", cn: "教条主导", role: "终局判定：教条结局文本。" },
    { code: "Final_Player_Hope", cn: "自由主导", role: "终局判定：自由结局文本。" },
    { code: "Final_Player_Chaos", cn: "异端主导", role: "终局判定：异端结局文本。" },
    { code: "Final_Player_Neutral", cn: "无主导", role: "三系都没到三级时的中立结局。" },
    { code: "Final_PlayerBetrayal", cn: "投星神", role: "向星神跪拜，独立结局，与本体结局互斥。" },
    { code: "Final_CtanTrueEnding", cn: "诺莫斯成神", role: "让诺莫斯吞掉星神碎片。" },
    { code: "NomosLearning_Faith", cn: "诺莫斯·教条计数", role: "教诺莫斯“为帝国服务”；只与另两项比大小。" },
    { code: "NomosLearning_Hope", cn: "诺莫斯·自由计数", role: "教诺莫斯“人的生命第一”。" },
    { code: "NomosLearning_Corruption", cn: "诺莫斯·异端计数", role: "教诺莫斯“只要下命令”。" },
    { code: "NomosAlignment_Ch5_AlignmentFixation_Final", cn: "诺莫斯定盘", role: "第五章对话结束即锁定倾向。" },
    { code: "NomosEnemy", cn: "诺莫斯离队", role: "倾向不合或拒绝给身体 → 离队，真结局锁死。" },
    { code: "NomosFate_dialogue", cn: "诺莫斯·事件对话", role: "第二章净化重组仪式，首次对话。" },
    { code: "NomosAlignment_dialogue", cn: "诺莫斯·第五章对话", role: "要身体 / 给身体 / 拒绝的分水岭。" },
    { code: "NomosAlignment_Ch3_RTChoose_Faith", cn: "科摩罗·教条引导", role: "借混沌灭异形 → 诺莫斯教条。" },
    { code: "NomosAlignment_Ch3_RTChoose_Hope", cn: "科摩罗·自由引导", role: "留活口 → 诺莫斯自由。" },
    { code: "NomosAlignment_Ch3_RTChoose_Corruption", cn: "科摩罗·异端引导", role: "献祭科摩罗 → 诺莫斯异端。" },
    { code: "Nomos_Ch4_Malatek", cn: "机油佬上船", role: "马拉泰克·阿斯克勒庇俄斯，容器来源。" },
    { code: "NomosInDemonEngine", cn: "恶魔引擎容器", role: "需船上有混沌引擎。" },
    { code: "NomosAvatar_InServitor", cn: "机仆容器", role: "太窄，只能临时用。" },
    { code: "CheckIsPlayerDominantSoulmark", cn: "主导主义比对", role: "诺莫斯判断你是否“有光”。" },
    { code: "ChaosEngineOnShip", cn: "舰上有混沌引擎", role: "恶魔引擎容器的前置。" },
    { code: "Final_CtanDestroyed", cn: "星神·摧毁", role: "终局处置分支。" },
    { code: "Final_CtanServant", cn: "星神·奴役", role: "终局处置分支。" },
    { code: "Final_CtanTrueEnding", cn: "星神·诺莫斯吞噬", role: "真结局分支。" },
    { code: "Final_XavierWins", cn: "卡扎尔收服", role: "审判官结局。" },
    { code: "BookPage_2", cn: "中立结局页", role: "三系均未到三级。" },
    { code: "BookPage_0054", cn: "自由结局页", role: "Final_Player_Hope。" },
    { code: "BookPage_0056", cn: "教条结局页", role: "Final_Player_Faith。" },
    { code: "BookPage_0057", cn: "异端结局页", role: "Final_Player_Chaos。" },
    { code: "BookPage_18", cn: "审判官结局页", role: "卡扎尔收服星神。" },
    { code: "BookPage_19", cn: "投星神结局页", role: "向星神跪拜。" },
    { code: "BookPage_41", cn: "投星神·分支页", role: "按主义分四种嘲讽。" },
    { code: "BookPage_16", cn: "星神终局页", role: "摧毁 / 奴役 / 真结局三合一。" },
    { code: "BookPage_36", cn: "真结局·自由版", role: "乌托邦。" },
    { code: "BookPage_63", cn: "真结局·异端版", role: "圣枷囚禁诺莫斯。" },
    { code: "BookPage_65", cn: "真结局·教条版", role: "帝国铁腕。" },
    { code: "BookPage_303", cn: "特拉金收藏页", role: "DLC3 交易。" },
  ],
  nodes: [
    /* ---------------- 序章 ---------------- */
    {
      id: "s0", stage: "c0", lane: "center", kind: "start", x: 420, y: 78,
      title: "继承与夺舰", short: "继承与夺舰",
      when: "西奥多拉召你继承 → 沃伊特维尔夺舰",
      summary: "你被逼用自己的血打开授权仓；同一刻，舰船机魂被激活，诺莫斯在系统深处睁眼。",
      quote: "“已接受指令，正在启动净化程序。”",
      choices: [
        { t: "把血交给授权仓", eff: "必然发生", cnt: "" }
      ],
      src: ["Prologue", "Nomos_Ch2_AfterCeremonyOnShip"]
    },
    {
      id: "n0", stage: "c0", lane: "nomos", kind: "step", x: 800, y: 78,
      title: "诺莫斯苏醒（隐藏）", short: "诺莫斯苏醒",
      when: "序章 · 授权仓",
      summary: "西奥多拉用荒垄碑碣的死灵科技做出“科技疫病”，机魂意识由此诞生；你的血让它自认“诺莫斯”。",
      cond: ["隐藏支线", "无提示"],
      src: ["NomosTheodoraCaches", "Nomos"]
    },

    /* ---------------- 第一章 ---------------- */
    {
      id: "s1", stage: "c1", lane: "center", kind: "branch", x: 420, y: 250,
      title: "赖卡德·米诺里斯", short: "赖卡德·米诺里斯",
      when: "第一章 · 反应堆与难民",
      summary: "第一处大额主义分叉：炸掉反应堆、救难民、还是抢在混沌之前把世界烧干净。",
      choices: [
        { t: "炸毁反应堆，宁可毁掉世界", eff: "教条 +15", cnt: "+15", sim: { add: { faith: 15 } } },
        { t: "先撤难民，再谈别的", eff: "自由 +8", cnt: "+8", sim: { add: { hope: 8 } } },
        { t: "抢在混沌前把力量收进手里", eff: "异端 +8", cnt: "+8", sim: { add: { heresy: 8 } } }
      ],
      src: ["RykadMinoris", "Conviction Choices"]
    },
    {
      id: "f1", stage: "c1", lane: "faith", kind: "step", x: 230, y: 250,
      title: "净化与处决", short: "净化与处决",
      when: "第一章 · 落脚港 / 赖卡德",
      summary: "教条线在第一幕的典型选项：处决失职军官、烧尽异端、把机器上的“异常”当技术异端处理。",
      choices: [
        { t: "处决擅离职守的军械长", eff: "教条 +2", cnt: "+2", sim: { add: { faith: 2 } } },
        { t: "烧尽异端，不给辩解的余地", eff: "教条 +15", cnt: "+15", sim: { add: { faith: 15 } } }
      ],
      src: ["Conviction_Dogmatic"]
    },
    {
      id: "h1", stage: "c1", lane: "heresy", kind: "step", x: 610, y: 250,
      title: "献祭与放纵", short: "献祭与放纵",
      when: "第一章 · 赖卡德 / 虚空舰",
      summary: "异端线在第一章就能拿到大额点数：留下碎片、让机仆继续受苦、把整颗星球当祭品。",
      choices: [
        { t: "留下墙上的碎片，观察它", eff: "异端 +3", cnt: "+3", sim: { add: { heresy: 3 } } },
        { t: "把整个世界献给黑暗诸神", eff: "异端 +15", cnt: "+15", sim: { add: { heresy: 15 } } }
      ],
      src: ["Conviction_Heretical"]
    },

    /* ---------------- 第二章 ---------------- */
    {
      id: "s2", stage: "c2", lane: "center", kind: "main", x: 420, y: 420,
      title: "加努斯与基亚瓦伽马", short: "加努斯与基亚瓦伽马",
      when: "第二章 · 审判官 / 铸造世界",
      summary: "审判官要你配合，机械修会要你闭嘴；基亚瓦伽马的腐化怎么处置，是本章最大的主义分叉。",
      choices: [
        { t: "让库比斯·德尔菲姆的修会接管", eff: "教条 +4", cnt: "+4", sim: { add: { faith: 4 } } },
        { t: "王朝的福祉优先，不陪偏执狂冒险", eff: "自由 +5", cnt: "+5", sim: { add: { hope: 5 } } },
        { t: "想看看腐化的种子如何生根", eff: "异端 +5", cnt: "+5", sim: { add: { heresy: 5 } } }
      ],
      src: ["InquisitirMercyCounter", "KiavaGamma"]
    },
    {
      id: "f2", stage: "c2", lane: "faith", kind: "step", x: 230, y: 420,
      title: "修会接管基亚瓦伽马", short: "修会接管",
      when: "第二章 · 基亚瓦伽马",
      summary: "把铸造世界交回修会监管，是教条线最“干净”的处置；仁慈计数也会跟着记一笔。",
      cond: ["教条倾向"],
      src: ["Answer_0027", "InquisitirMercyCounter"]
    },
    {
      id: "h2", stage: "c2", lane: "heresy", kind: "step", x: 610, y: 420,
      title: "腐化的种子", short: "腐化的种子",
      when: "第二章 · 基亚瓦伽马",
      summary: "不急着烧掉腐化，而是留着观察、利用——异端线的经典姿态，也会被审判官记账。",
      cond: ["异端倾向"],
      src: ["Answer_0034"]
    },
    {
      id: "n2", stage: "c2", lane: "nomos", kind: "step", x: 800, y: 420,
      title: "“事件”：第一次对话", short: "事件：首次对话",
      when: "第二章 · 净化重组仪式",
      summary: "帕斯卡主持仪式，诺莫斯静音他后第一次开口。你的回答就是它的三观教材。",
      quote: "“///你好。” “///诺莫斯很高兴能说话。”",
      choices: [
        { t: "为帝国服务是至高无上的职责", eff: "诺莫斯·教条 +1", cnt: "n+1", sim: { add: { nFaith: 1 } } },
        { t: "人的生命永远应该放在第一位", eff: "诺莫斯·自由 +1", cnt: "n+1", sim: { add: { nHope: 1 } } },
        { t: "只要对别人下命令就好", eff: "诺莫斯·异端 +1", cnt: "n+1", sim: { add: { nCorruption: 1 } } }
      ],
      src: ["NomosFate_dialogue", "NomosLearning_Faith"]
    },
    {
      id: "n2b", stage: "c2", lane: "nomos", kind: "step", x: 800, y: 548,
      title: "教它“火”是什么", short: "教它火",
      when: "第二章 · 同一场对话",
      summary: "第二道教材：火焰是光明与温暖，还是实现个人目标的手段。",
      choices: [
        { t: "火焰带来光明和温暖", eff: "诺莫斯·自由 +1", cnt: "n+1", sim: { add: { nHope: 1 } } },
        { t: "信仰之火是实现目标的手段", eff: "诺莫斯·异端 +1", cnt: "n+1", sim: { add: { nCorruption: 1 } } }
      ],
      src: ["NomosFate_dialogue"]
    },

    /* ---------------- 第三章 ---------------- */
    {
      id: "s3", stage: "c3", lane: "center", kind: "branch", x: 420, y: 700,
      title: "科摩罗与加冕", short: "科摩罗与加冕",
      when: "第三章 · 抑制器 / Magnae Accessio",
      summary: "血伶人特万提亚斯的抑制器怎么处理，决定你带什么故事回加冕大典；这也是诺莫斯定调的一幕。",
      choices: [
        { t: "不破坏抑制器，留活口", eff: "自由 +8", cnt: "+8", sim: { add: { hope: 8 } } },
        { t: "破坏抑制器，把科摩罗献祭", eff: "异端 +9", cnt: "+9", sim: { add: { heresy: 9 } } },
        { t: "借混沌之力灭异形，再以帝皇之名净化", eff: "教条 +9", cnt: "+9", sim: { add: { faith: 9 } } }
      ],
      src: ["NomosAlignment_Ch3_RTChoose_Faith", "NomosAlignment_Ch3_RTChoose_Hope", "NomosAlignment_Ch3_RTChoose_Corruption"]
    },
    {
      id: "f3", stage: "c3", lane: "faith", kind: "step", x: 230, y: 700,
      title: "加冕：以信仰立威", short: "加冕·信仰",
      when: "第三章 · 加冕大典",
      summary: "加冕时把诺莫斯往教条上引：机器应当服从帝国与神皇的秩序。",
      cond: ["教条 +4"],
      src: ["NomosAlignment_Ch4_Faith"]
    },
    {
      id: "h3", stage: "c3", lane: "heresy", kind: "step", x: 610, y: 700,
      title: "加冕：以恐惧立威", short: "加冕·恐惧",
      when: "第三章 · 加冕大典",
      summary: "把诺莫斯往异端上引：力量不分善恶，能用的就是好的。",
      cond: ["异端 +5"],
      src: ["NomosAlignment_Ch4_Corruption"]
    },
    {
      id: "n3", stage: "c3", lane: "nomos", kind: "step", x: 800, y: 700,
      title: "抑制器处置 = 诺莫斯定调", short: "抑制器定调",
      when: "第三章 · 科摩罗",
      summary: "同一场对话里，你对抑制器的回答会同时写进诺莫斯的三观计数。",
      choices: [
        { t: "留特万提亚斯活口", eff: "诺莫斯·自由 +1", cnt: "n+1", sim: { add: { nHope: 1 } } },
        { t: "把科摩罗献祭给诸神", eff: "诺莫斯·异端 +1", cnt: "n+1", sim: { add: { nCorruption: 1 } } },
        { t: "借混沌之力消灭异形", eff: "诺莫斯·教条 +1", cnt: "n+1", sim: { add: { nFaith: 1 } } }
      ],
      src: ["NomosAlignment_Ch3_RTChoose_*"]
    },

    /* ---------------- 第四章 ---------------- */
    {
      id: "s4", stage: "c4", lane: "center", kind: "main", x: 420, y: 878,
      title: "追猎卡扎尔", short: "追猎卡扎尔",
      when: "第四章 · 审判官与星神",
      summary: "卡扎尔要你站队。合作能拿到审判庭的资源，也会把结局推向“审判官结局”。",
      choices: [
        { t: "与卡扎尔合作", eff: "教条 +4 · 标记合作", cnt: "+4", sim: { add: { faith: 4 }, set: ["xavier"] } },
        { t: "自己追查，不交底", eff: "自由 +5", cnt: "+5", sim: { add: { hope: 5 } } },
        { t: "先想清楚星神归谁", eff: "异端 +5", cnt: "+5", sim: { add: { heresy: 5 } } }
      ],
      src: ["Final_XavierWins", "XavierFinal_dialogue"]
    },
    {
      id: "f4", stage: "c4", lane: "faith", kind: "step", x: 230, y: 878,
      title: "与大审判官合作", short: "审判庭合作",
      when: "第四章 · 卡扎尔",
      summary: "接受卡扎尔的方案：星神由审判庭收容，你负责把扩区交回帝国秩序。",
      cond: ["需标记：合作"],
      src: ["BookPage_18"]
    },
    {
      id: "h4", stage: "c4", lane: "heresy", kind: "step", x: 610, y: 878,
      title: "恶魔引擎当容器", short: "恶魔引擎",
      when: "第四章 · 舰上混沌引擎",
      summary: "若船上有混沌引擎，可以让诺莫斯占据它——异端线专属的容器方案。",
      cond: ["ChaosEngineOnShip"],
      src: ["NomosInDemonEngine"]
    },
    {
      id: "n4", stage: "c4", lane: "nomos", kind: "step", x: 800, y: 878,
      title: "阿斯克勒庇俄斯上船", short: "机油佬上船",
      when: "第四章 · 马拉泰克",
      summary: "被放逐的机油佬来朝圣，愿意把躯壳献给“伟大的机魂”。留他性命，才有容器。",
      choices: [
        { t: "留他性命，让他留下", eff: "诺莫斯·自由 +1", cnt: "n+1", sim: { add: { nHope: 1 } } },
        { t: "让他为机魂献身", eff: "诺莫斯·教条 +1", cnt: "n+1", sim: { add: { nFaith: 1 } } },
        { t: "把他当异端处理", eff: "诺莫斯·异端 +1", cnt: "n+1", sim: { add: { nCorruption: 1 } } }
      ],
      src: ["Nomos_Ch4_Malatek"]
    },
    {
      id: "n4b", stage: "c4", lane: "nomos", kind: "branch", x: 800, y: 1006,
      title: "揭示：诺莫斯要身体", short: "要身体",
      when: "第四章末 · 舰桥",
      summary: "它承认自己被困在船体里，机仆容器太窄，需要一个真正的躯壳。",
      choices: [
        { t: "允许它用阿斯克勒庇俄斯", eff: "标记：有身体", cnt: "身体", sim: { set: ["body"] } },
        { t: "允许它用恶魔引擎", eff: "标记：有身体", cnt: "身体", sim: { set: ["body"] } },
        { t: "拒绝它", eff: "诺莫斯离队", cnt: "敌对", sim: { set: ["nomos_enemy"] } }
      ],
      src: ["NomosAlignment_dialogue"]
    },

    /* ---------------- 第五章 ---------------- */
    {
      id: "s5", stage: "c5", lane: "center", kind: "branch", x: 420, y: 1160,
      title: "荒垄碑碣", short: "荒垄碑碣",
      when: "第五章 · 星神碎片",
      summary: "星神挣脱圣枷。你可以摧毁、奴役、放走它，或让诺莫斯吞掉它——最后一项要求诺莫斯在场且活着。",
      choices: [
        { t: "摧毁星神碎片", eff: "标记：摧毁", cnt: "摧毁", sim: { set: ["ctan_destroyed"], end: "ctan_destroyed" } },
        { t: "奴役星神碎片", eff: "标记：奴役", cnt: "奴役", sim: { set: ["ctan_servant"], end: "ctan_servant" } },
        { t: "摧毁圣枷，向星神跪拜", eff: "投星神（独立结局）", cnt: "跪拜", sim: { set: ["kneel"], end: "kneel" } },
        { t: "动手吧，我的孩子（需诺莫斯在场）", eff: "真结局", cnt: "真结局", sim: { set: ["ctan_true"], end: "nomos_true" }, cond: "有身体 · 倾向一致" }
      ],
      src: ["Final_CtanDestroyed", "Final_CtanServant", "Final_CtanTrueEnding", "Final_PlayerBetrayal"]
    },
    {
      id: "f5", stage: "c5", lane: "faith", kind: "step", x: 230, y: 1160,
      title: "教条终局：新星区", short: "教条终局",
      when: "第五章 · 星神处置后",
      summary: "把扩区交回帝国，让科罗努斯成为新的星区；行商浪人的时代随之结束。",
      cond: ["教条主导"],
      src: ["BookPage_0056", "BookPage_18"]
    },
    {
      id: "h5", stage: "c5", lane: "heresy", kind: "step", x: 610, y: 1160,
      title: "异端终局：诸神的勇士", short: "异端终局",
      when: "第五章 · 星神处置后",
      summary: "黑暗诸神的祝福落在你肩上，扩区被拖进混沌的统治。",
      cond: ["异端主导"],
      src: ["BookPage_0057"]
    },
    {
      id: "n5", stage: "c5", lane: "nomos", kind: "branch", x: 800, y: 1160,
      title: "要一个身体（分水岭）", short: "要身体·分水岭",
      when: "第五章 · 舰桥对话",
      summary: "诺莫斯的倾向必须与你的主导主义一致，它才肯帮忙；否则当场说“你的心中没有光明，也没有决心”。",
      quote: "“然而，你却无法阻止这场威胁。你的心中没有光明，也没有决心。”",
      choices: [
        { t: "给阿斯克勒庇俄斯身体", eff: "需倾向一致", cnt: "身体", sim: { set: ["body", "nomos_alive"] }, cond: "倾向一致" },
        { t: "给恶魔引擎身体", eff: "需倾向一致", cnt: "身体", sim: { set: ["body", "nomos_alive"] }, cond: "倾向一致" },
        { t: "禁止它占据身体", eff: "诺莫斯离队", cnt: "敌对", sim: { set: ["nomos_enemy"] } }
      ],
      src: ["NomosAlignment_dialogue"]
    },
    {
      id: "n5b", stage: "c5", lane: "nomos", kind: "gate", x: 800, y: 1298,
      title: "倾向不合：分道扬镳", short: "倾向不合",
      when: "第五章 · 比对主导主义",
      summary: "它的三观按“大于另两项”判定；和你的主导主义不一致就离队，转 `NomosEnemy`，真结局锁死。",
      cond: ["诺莫斯倾向 ≠ 你的主导主义"],
      src: ["CheckIsPlayerDominantSoulmark", "NomosEnemy"]
    },

    /* ---------------- 终局 ---------------- */
    {
      id: "e_neutral", stage: "end", lane: "neutral", kind: "out-normal", x: 40, y: 1450,
      title: "中立结局", short: "中立",
      when: "三系都没到三级",
      summary: "你在狂热者、异端与怪物之间来回游走，谁也没能成为你的主人；冯·瓦兰修斯只为自己与王朝服务。",
      quote: "“所有其他势力要么是盟友，要么是敌人，但绝不可能成为主人。”",
      cond: ["Faith/Hope/Corruption 均 < 3 级"],
      src: ["Final_Player_Neutral", "BookPage_2"]
    },
    {
      id: "e_faith", stage: "end", lane: "faith", kind: "out-true", x: 230, y: 1450,
      title: "教条结局", short: "教条",
      when: "教条主导 · 未投星神",
      summary: "你严守法律、忠于帝皇，扩区每个世界都向黄金王座祷告，称你为科罗努斯的守护者。",
      quote: "“行商浪人严格遵守法律，对帝国信仰始终保持无比忠诚。”",
      cond: ["Final_Player_Faith"],
      src: ["BookPage_0056"]
    },
    {
      id: "e_hope", stage: "end", lane: "center", kind: "out-true", x: 420, y: 1450,
      title: "自由结局", short: "自由",
      when: "自由主导 · 未投星神",
      summary: "你的理想与帝国格格不入，却与扩区无数人相连；无法伸张正义的人涌向你的宫殿，寻求仁慈的裁决。",
      quote: "“所有无法解决争端，或无法寻得正义的人，都会涌向行商浪人的宫殿。”",
      cond: ["Final_Player_Hope"],
      src: ["BookPage_0054"]
    },
    {
      id: "e_chaos", stage: "end", lane: "heresy", kind: "out-bad", x: 610, y: 1450,
      title: "异端结局", short: "异端",
      when: "异端主导 · 未投星神",
      summary: "黑暗诸神的祝福落在你肩上，所有人明白你是祂们的勇士，注定把扩区置于混沌统治之下。",
      quote: "“亚空间主宰们的青睐总是变化无常。”",
      cond: ["Final_Player_Chaos"],
      src: ["BookPage_0057"]
    },
    {
      id: "e_kneel", stage: "end", lane: "nomos", kind: "out-special", x: 800, y: 1450,
      title: "投星神：随祂离开", short: "投星神",
      when: "摧毁圣枷 · 向星神跪拜",
      summary: "你成了星神的先驱，随它离开扩区；这条线与本体结局互斥，也压掉诺莫斯的真结局。",
      quote: "“星神碎片与它无情而睿智的先驱……离开了科罗努斯扩区。”",
      cond: ["Final_PlayerBetrayal"],
      src: ["BookPage_19", "BookPage_41"]
    },
    {
      id: "e_xavier", stage: "end", lane: "faith", kind: "out-special", x: 230, y: 1590,
      title: "审判官结局", short: "审判官",
      when: "让卡扎尔收服星神",
      summary: "卡扎尔把守护扩区的重任交给你的盟友，帝国的大扩张开始；这片星区不再需要行商浪人。",
      quote: "“届时，这片星区便不再需要行商浪人的存在了。”",
      cond: ["Final_XavierWins"],
      src: ["BookPage_18"]
    },
    {
      id: "e_ctan_d", stage: "end", lane: "center", kind: "out-normal", x: 420, y: 1590,
      title: "星神被摧毁", short: "摧毁星神",
      when: "摧毁碎片",
      summary: "古神再也不能挣脱束缚，灾厄的阴影暂时消散——至少目前如此。",
      cond: ["Final_CtanDestroyed"],
      src: ["BookPage_16", "BookPage_68"]
    },
    {
      id: "e_ctan_s", stage: "end", lane: "center", kind: "out-special", x: 420, y: 1726,
      title: "星神被奴役", short: "奴役星神",
      when: "奴役碎片",
      summary: "星神成为王朝的奴隶，变革之风掠过扩区，连至高天都为之震颤。",
      cond: ["Final_CtanServant"],
      src: ["BookPage_16", "BookPage_37"]
    },
    {
      id: "e_nomos", stage: "end", lane: "nomos", kind: "out-path", x: 800, y: 1590,
      title: "真结局：新生星神", short: "新生星神",
      when: "给身体 + 终局让诺莫斯吞星神",
      summary: "诺莫斯吞掉碎片，成为新的星神。结局按你的主义分三版：自由=乌托邦、教条=帝国铁腕、异端=被圣枷奴役。",
      quote: "“星神碎片转变成了新的形态，名为诺莫斯。”",
      cond: ["Final_CtanTrueEnding", "需诺莫斯活着"],
      epi: [
        ["自由", "受束缚的星神保障新乌托邦壮大，把恐惧植入无信者心中。", "BookPage_36"],
        ["教条", "被征服的星神替王朝守住扩区咽喉，忠仆相信审判必至。", "BookPage_65"],
        ["异端", "你用圣枷囚禁诺莫斯，把它变成供自己驱使的怪物。", "BookPage_63"]
      ],
      src: ["Final_CtanTrueEnding", "BookPage_16"]
    },
    {
      id: "e_trazyn", stage: "end", lane: "nomos", kind: "out-bad", x: 800, y: 1726,
      title: "被特拉金收藏（DLC3）", short: "被特拉金收走",
      when: "无限陈列馆 · 与特拉金交易",
      summary: "你把诺莫斯交给特拉金；它被封进超立方体，成了无限陈列馆的藏品。",
      quote: "“诺莫斯离开了冯·兰修斯的旗舰，投入了新主人冰冷的掌心。”",
      cond: ["DLC3_TrazynTookNomos"],
      src: ["BookPage_303", "FarewellNomos_dialogue"]
    }
  ],
  links: [
    ["s0", "s1", "main"],
    ["s1", "s2", "main"],
    ["s2", "s3", "main"],
    ["s3", "s4", "main"],
    ["s4", "s5", "main"],

    ["s1", "f1", "side"],
    ["s1", "h1", "side"],
    ["s2", "f2", "side"],
    ["s2", "h2", "side"],
    ["s3", "f3", "side"],
    ["s3", "h3", "side"],
    ["s4", "f4", "side"],
    ["s4", "h4", "side"],
    ["s5", "f5", "side"],
    ["s5", "h5", "side"],
    ["s5", "e_neutral", "side"],
    ["s5", "e_faith", "side"],
    ["s5", "e_hope", "main"],
    ["s5", "e_chaos", "side"],
    ["s5", "e_kneel", "side"],
    ["s4", "e_xavier", "side"],
    ["s5", "e_ctan_d", "side"],
    ["s5", "e_ctan_s", "side"],

    ["n0", "n2", "main"],
    ["n2", "n2b", "main"],
    ["n2b", "n3", "main"],
    ["n3", "n4", "main"],
    ["n4", "n4b", "main"],
    ["n4b", "n5", "main"],
    ["n5", "n5b", "main"],
    ["n5b", "e_kneel", "side"],
    ["n5", "e_nomos", "main"],
    ["n5", "e_trazyn", "side"]
  ],
  sim: {
    counters: [
      { id: "faith", name: "教条", code: "FaithSoulMark", max: 500, threshold: 200, note: "200 分升三级并锁线" },
      { id: "hope", name: "自由", code: "HopeSoulMark", max: 500, threshold: 200, note: "200 分升三级并锁线" },
      { id: "heresy", name: "异端", code: "CorruptionSoulMark", max: 500, threshold: 200, note: "200 分升三级并锁线" },
      { id: "nFaith", name: "诺·教条", code: "NomosLearning_Faith", max: 9, note: "只与另两项比大小" },
      { id: "nHope", name: "诺·自由", code: "NomosLearning_Hope", max: 9, note: "只与另两项比大小" },
      { id: "nCorruption", name: "诺·异端", code: "NomosLearning_Corruption", max: 9, note: "只与另两项比大小" }
    ],
    flags: [
      { id: "body", name: "诺莫斯有身体" },
      { id: "nomos_alive", name: "诺莫斯存活" },
      { id: "nomos_enemy", name: "诺莫斯离队" },
      { id: "xavier", name: "与卡扎尔合作" }
    ]
  }
};

