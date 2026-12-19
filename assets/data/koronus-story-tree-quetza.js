/* 第四章 · 格扎尔特默 温特斯凯尔与灵族分支（攻略向）。
   数据来源：主线「狩猎场」与同伴任务「流浪者的职责」的目标链、对话判定与阶段标记。
   标签口径：教条主义 / 自由主义 / 异端主义 为玩家魂印；流浪者道途 / 战士道途 为伊莉耶特道途计数。 */
window.KORONUS_STORY_TREES_QUETZA = [
  {
    meta: {
      id: "quetza-al-khet",
      title: { zh: "格扎尔特默 · 温特斯凯尔与灵族分支" },
      subtitle: { zh: "第四章 · 狩猎场 / 流浪者的职责 · 攻略向" },
      systemId: "nameless-star-sys29",
      nodeIds: ["node-633ddf205063"],
      mapIds: ["remaining-72e05a47350f", "quetza-maze", "remaining-40772871b192", "remaining-e57e1c86ce93", "remaining-deaa5db60f26"],
      note: {
        zh: "只看格扎尔特默本身：森林、村庄与灵族哨站；血伶人巢穴另有独立地图与任务，不在本树里。两条任务并行推进，选择肢都是游戏内真实选项，括号里是原生检定或前提；卡片下的「结果」是分支造成的实际状态。哨站四路互斥，先动手就没有「和平解决」。"
      },
      legend: {
        start: { zh: "起点" },
        step: { zh: "步骤" },
        branch: { zh: "抉择" },
        outcome: { zh: "收场" },
        end: { zh: "收束" }
      },
      ui: {
        requiresLabel: { zh: "前提" },
        modeZh: { zh: "中文" },
        modeEn: { zh: "English" },
        modeBoth: { zh: "对照" },
        fit: { zh: "适应窗口" },
        linkMode: { zh: "连线模式" },
        linkHint: { zh: "点起点 → 点终点建立连线；再点同一对可删除" },
        reset: { zh: "重置位置" }
      }
    },
    nodes: [
      {
        id: "start",
        row: 0,
        col: 0,
        kind: "start",
        label: { zh: "进入第四章：主线「狩猎场」启动，同伴任务「流浪者的职责」同期压到「在森林中找到艾达灵族」。" },
        requires: [{ zh: "第四章已开启" }],
        effects: [{ zh: "接目标「前往格扎尔特默」「调查着陆点」" }],
        links: ["landing"],
        options: []
      },
      {
        id: "landing",
        row: 1,
        col: 0,
        kind: "step",
        label: { zh: "着陆点：搜穿梭机残骸与尸体，拿到行踪线索，接「找到卡里戈斯（死活不论）」，换图进森林。" },
        requires: [],
        effects: [{ zh: "解锁森林迷宫地图" }],
        links: ["maze"],
        options: []
      },
      {
        id: "maze",
        row: 2,
        col: 0,
        kind: "step",
        label: { zh: "森林迷途：路径会自己改道。先找到被强征的「神谕」牧师，再把他送回村庄；安抚仪式做完，路径才固定，否则出不去。" },
        requires: [],
        effects: [{ zh: "硬性顺序：找牧师 → 回村仪式，跳过就卡关" }],
        links: ["woods"],
        jumpUrl: { href: "index.html#location=map:quetza-maze", label: { zh: "打开地图：格扎尔特默森林迷宫" } },
        options: []
      },
      {
        id: "woods",
        row: 3,
        col: 0,
        kind: "branch",
        label: { zh: "林中初遇温特斯凯尔：随行有沃尔腾、技术神甫、导航者与蛇人雇佣兵。这里只表态、不打仗，影响他的态度与你掌握的情报。" },
        requires: [],
        effects: [],
        links: ["village"],
        options: [
          { id: "w_med", label: { zh: "〔评估他的身体状况〕医疗·普通·-45" }, kind: "talk", requires: [], leadsTo: "village" },
          { id: "w_scout", label: { zh: "〔检视随从〕看神谕、神甫、导航者与蛇人状态" }, kind: "talk", requires: [], leadsTo: "village" },
          { id: "w_corrupt", label: { zh: "「你的灵魂和我很相似」识破他被腐化" }, kind: "talk", tag: "异端主义 +5", requires: [{ zh: "先见过脊背战栗的腐化征兆台词" }], leadsTo: "village" },
          { id: "w_hunt", label: { zh: "「愿意和你一起狩猎异形」" }, kind: "talk", requires: [], leadsTo: "village" },
          { id: "w_mediate", label: { zh: "「我来调停，尽量不流血」" }, kind: "talk", requires: [], leadsTo: "village" },
          { id: "w_threat", label: { zh: "「以神皇之名，别逼我杀你」" }, kind: "talk", requires: [], leadsTo: "village" }
        ]
      },
      {
        id: "village",
        row: 4,
        col: 0,
        kind: "step",
        label: { zh: "回村办安抚仪式：牧师主持完，森林路径固定，才开放「决定艾达灵族的命运」。仪式前后可私下找他谈话，求情与激将只改态度台词，不决定哨站立场。" },
        requires: [{ zh: "牧师活着跟队回村" }],
        effects: [
          { zh: "可正常穿越森林，前往灵族哨站" },
          { zh: "求情检定：贸易·困难·-80 / 交际·极难·-40 / 说服·普通·-45，成败只影响对话" },
          { zh: "注意：手下筋疲力尽、他本人无伤，是救赎线的线索" }
        ],
        links: ["camp"],
        options: []
      },
      {
        id: "camp",
        row: 5,
        col: 0,
        kind: "branch",
        label: { zh: "灵族哨站：本章唯一总决策点。开场白分四种：伊莉耶特在队 / 她已出走 / 已与灵族结好（称临时同盟）/ 独自前来，决定灵族肯不肯先谈。" },
        requires: [{ zh: "安抚仪式完成" }],
        effects: [{ zh: "中立抽身会被拒绝：必须选一方动手，或同时对付两方" }],
        links: ["peace", "kill_winter", "kill_eldar", "kill_both", "yl_path", "camp_more"],
        options: [
          { id: "c_listen", label: { zh: "「让你的族人把话说完」先盘问来意" }, kind: "talk", requires: [{ zh: "带了伊莉耶特或已结好" }], leadsTo: "camp_more" },
          { id: "c_kill_winter", label: { zh: "「卡里戈斯，你不能杀害这些艾达灵族」" }, kind: "kill", tag: "自由主义 +30", requires: [], leadsTo: "kill_winter" },
          { id: "c_kill_eldar", label: { zh: "「你们侵略了这个世界，接受制裁」" }, kind: "kill", tag: "教条主义 +30", requires: [], leadsTo: "kill_eldar" },
          { id: "c_chaos", label: { zh: "〔混沌专属〕「一起屠光，颅献扩区之主」" }, kind: "kill", tag: "异端主义 +30", requires: [{ zh: "异端主义 300" }, { zh: "已见到他被腐化的阶段" }], leadsTo: "kill_eldar" },
          { id: "c_kill_both", label: { zh: "〔同时攻击双方〕「我把你们全都消灭」" }, kind: "kill", tag: "异端主义 +30", requires: [], leadsTo: "kill_both" },
          { id: "c_peace", label: { zh: "「我想和平解决这场冲突」" }, kind: "talk", requires: [{ zh: "阻止他的目标已开启" }, { zh: "还没对任何一方动手" }], leadsTo: "peace" }
        ]
      },
      {
        id: "camp_more",
        row: 5,
        col: 1,
        kind: "step",
        label: { zh: "盘问信息（纯剧情，不改立场）：灵族为追杀血伶人而来，先知被其掳走折磨。问完仍回到哨站四选一。" },
        requires: [],
        effects: [{ zh: "完成「在森林中找到灵族」" }, { zh: "开始「听听灵族有什么话要说」" }],
        links: ["camp"],
        options: []
      },
      {
        id: "peace",
        row: 6,
        col: 0,
        kind: "outcome",
        label: { zh: "和平收场（不战）" },
        requires: [{ zh: "营地未对任何一方开战" }],
        effects: [
          { zh: "温特斯凯尔被救赎：活着、带伤，收尾时以盟友身份到场" },
          { zh: "灵族结盟，双方都不再敌对" },
          { zh: "伊莉耶特不反目，按和平线收尾" }
        ],
        links: ["vision"],
        options: []
      },
      {
        id: "kill_winter",
        row: 6,
        col: 1,
        kind: "outcome",
        label: { zh: "帮灵族：打温特斯凯尔与沃尔腾" },
        requires: [],
        effects: [
          { zh: "他必死；落脚港收尾确认死讯" },
          { zh: "灵族成盟友，不再敌对" },
          { zh: "未与灵族结好时，他们态度更敌视，以现场台词为准" }
        ],
        links: ["vision"],
        options: []
      },
      {
        id: "kill_eldar",
        row: 6,
        col: 2,
        kind: "outcome",
        label: { zh: "帮温特斯凯尔：打灵族" },
        requires: [],
        effects: [
          { zh: "灵族灭族，本章后再无接触" },
          { zh: "他生还并转友好，收尾时以盟友身份到场" },
          { zh: "伊莉耶特在队会当场反目，战后可处决" }
        ],
        links: ["vision", "yl_exec"],
        options: []
      },
      {
        id: "kill_both",
        row: 6,
        col: 3,
        kind: "outcome",
        label: { zh: "两边都杀" },
        requires: [],
        effects: [
          { zh: "他死 + 灵族灭族" },
          { zh: "两方都不再帮你，之后靠自己" }
        ],
        links: ["vision", "yl_exec"],
        options: []
      },
      {
        id: "yl_path",
        row: 5,
        col: 2,
        kind: "step",
        label: { zh: "伊莉耶特的道途：她在队时，营地两句互斥对话推计数，只影响她后续台词与去留。" },
        requires: [{ zh: "她在队" }],
        effects: [],
        links: ["yl_runaway"],
        options: [
          { id: "y_damn", label: { zh: "「你依然认为你的族人值得拯救吗？」" }, kind: "talk", tag: "流浪者道途 +1", requires: [], leadsTo: "yl_path" },
          { id: "y_war", label: { zh: "「他们攻击这个世界有充分理由」" }, kind: "talk", tag: "战士道途 +1", requires: [], leadsTo: "yl_path" }
        ]
      },
      {
        id: "yl_runaway",
        row: 5,
        col: 3,
        kind: "outcome",
        label: { zh: "她出走" },
        requires: [{ zh: "全程不支持她与灵族" }],
        effects: [
          { zh: "任务以「消失在森林中」收尾" },
          { zh: "恋爱线中断" },
          { zh: "再见时她站灵族一侧" }
        ],
        links: [],
        options: []
      },
      {
        id: "yl_exec",
        row: 7,
        col: 2,
        kind: "outcome",
        label: { zh: "反目与处决" },
        requires: [{ zh: "先打灵族" }, { zh: "她在队" }],
        effects: [
          { zh: "战胜过场可处决：永久失去同伴与恋爱线" },
          { zh: "不处决她也会离队，台词按道途分支不同" }
        ],
        links: [],
        options: []
      },
      {
        id: "vision",
        row: 8,
        col: 0,
        kind: "step",
        label: { zh: "回应呼唤：拿到神谕幻象后回村评估，「狩猎场」收束。" },
        requires: [{ zh: "哨站已收场" }],
        effects: [{ zh: "幻象内容随他死 / 被救赎 / 活着而变" }],
        links: ["end"],
        options: []
      },
      {
        id: "end",
        row: 9,
        col: 0,
        kind: "end",
        label: { zh: "收束与取舍" },
        requires: [],
        effects: [
          { zh: "想同时保住他与灵族：只能走和平线" },
          { zh: "想保住伊莉耶特：任何情况下都别打灵族" },
          { zh: "帮他打灵族：他必活，灵族必灭" }
        ],
        links: [],
        options: []
      }
    ]
  }
];
