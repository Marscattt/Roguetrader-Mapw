/* 扎尔科夫 · 牢笼与总督继承（攻略向）。
   顺序按游戏实际流程：营地准备（耳罩、提取液）→ 试炼比武 → 宣誓 → 断电 → 梅罗 → 拒生花 → 古墓 → 日记 → 死灵 → 总督线 → 首席战士线 → 抗命 → 防守 → 第四章。
   人选卡紧邻各自结局，按人物分车道；结局不再沉到页面最底部，避免长线被中间卡片挡路绕弧。
   文案只写选择、前提、操作与后果；查不到后续影响的直接写明只是台词或战场差分。 */
window.KORONUS_STORY_TREES_ZARKOV = [
  {
    meta: {
      id: "zarkov-cage",
      title: { zh: "扎尔科夫 · 牢笼与总督继承" },
      subtitle: { zh: "第二章 / 第四章 · 太阳之泪 · 攻略向" },
      systemId: "dlc3-sys17",
      order: 17,
      nodeIds: ["node-b6e6abca936f"],
      mapIds: ["remaining-f04ff0b0a479", "remaining-d2074578a908", "remaining-8b70d7f4c5d3", "remaining-7515c92f7de0"],
      note: {
        zh: "上半段是从登陆到死灵的流程；总督线与首席战士线各自两个人选，分两条车道；人选卡紧邻各自结局，按人物分列。"
      },
      legend: {
        start: { zh: "起点" },
        step: { zh: "步骤" },
        branch: { zh: "抉择" },
        outcome: { zh: "收场" },
        end: { zh: "结局" }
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
        label: { zh: "抵达牢笼（第二章）：扎尔科夫是太阳之泪唯一有剧情的行星，登陆点就是幸存者营地。" },
        requires: [{ zh: "第二章已开启" }],
        effects: [{ zh: "解锁牢笼（袭击前 / 后两版）、拒生花之巢、失落古墓三张图" }],
        links: ["gear"],
        jumpUrl: { href: "index.html#location=map:remaining-f04ff0b0a479", label: { zh: "打开地图：牢笼" } },
        options: []
      },
      {
        id: "gear",
        row: 1,
        col: 0,
        kind: "branch",
        label: { zh: "薇德卡的耳罩（隔音装置）：军需官上尉薇德卡·杜纳芙斯卡手里有一副祖传隔音耳罩，当地木材加植物隔音材料改的，原本是音阵兵的装备。全团只有这一副，挡不住拒生花的尖啸，只能把影响往后拖。" },
        requires: [],
        effects: [{ zh: "这是她提出的请求，耳罩只有一副，给谁由你定" }],
        links: ["gear_take", "gear_leave"],
        options: [
          { id: "e_take", label: { zh: "收下，自己戴上" }, kind: "give", requires: [], leadsTo: "gear_take" },
          { id: "e_leave", label: { zh: "留给她手下的士兵" }, kind: "give", requires: [], leadsTo: "gear_leave" }
        ]
      },
      {
        id: "gear_take",
        row: 2,
        col: -1,
        kind: "outcome",
        label: { zh: "耳罩归你" },
        requires: [],
        effects: [
          { zh: "尖啸正面压来时，影响被削掉一截" },
          { zh: "只能拖延，撑不了太久；士兵手里从此没有这层防护" }
        ],
        links: ["extract"],
        options: []
      },
      {
        id: "gear_leave",
        row: 2,
        col: 1,
        kind: "outcome",
        label: { zh: "耳罩留给士兵" },
        requires: [],
        effects: [
          { zh: "士兵戴上耳罩，少受些尖啸的折磨" },
          { zh: "你自己没有这层防护，尖啸照常作用于你" }
        ],
        links: ["extract"],
        options: []
      },
      {
        id: "extract",
        row: 3,
        col: 0,
        kind: "branch",
        label: { zh: "腐化提取液：比武前，巴托什斯基上校递来一管提取液，说军团从入伍起就在备这东西。喝下去能扛住他刀上的毒，身体顶不住就只剩一场虚弱。" },
        requires: [{ zh: "试炼比武开始前" }],
        effects: [],
        links: ["extract_yes", "extract_no"],
        options: [
          { id: "x_yes", label: { zh: "接过，喝下去" }, kind: "talk", requires: [], leadsTo: "extract_yes" },
          { id: "x_no", label: { zh: "不喝" }, kind: "talk", requires: [], leadsTo: "extract_no" }
        ]
      },
      {
        id: "extract_yes",
        row: 4,
        col: -1,
        kind: "outcome",
        label: { zh: "喝下提取液" },
        requires: [],
        effects: [
          { zh: "毒素抗性：比武里上校划来的那一刀，能硬扛过去" },
          { zh: "身体顶不住时，换来的是一身不适与虚弱，抗性拿不到" }
        ],
        links: ["duel"],
        options: []
      },
      {
        id: "extract_no",
        row: 4,
        col: 1,
        kind: "outcome",
        label: { zh: "不喝" },
        requires: [],
        effects: [{ zh: "没有毒素抗性，比武照常打，不受这管东西影响" }],
        links: ["duel"],
        options: []
      },
      {
        id: "duel",
        row: 5,
        col: 0,
        kind: "step",
        label: { zh: "试炼比武：按军团传统，先在广场与伊兹德里格·巴托什斯基单挑。他输了才卸任指挥官，把军团交给你定夺。" },
        requires: [],
        effects: [
          { zh: "必经步骤，不能跳过" },
          { zh: "比武胜负只改台词，不改后面的可选项与结局" }
        ],
        links: ["oath"],
        options: []
      },
      {
        id: "oath",
        row: 6,
        col: 0,
        kind: "branch",
        label: { zh: "军团宣誓：薇德卡单独觐见，问第32团是否向王朝重新宣誓。" },
        requires: [],
        effects: [],
        links: ["oath_yes", "oath_no"],
        options: [
          { id: "o_yes", label: { zh: "准许宣誓，军团恢复建制" }, kind: "talk", requires: [], leadsTo: "oath_yes" },
          { id: "o_no", label: { zh: "拒绝：「杜纳芙斯卡上尉，回你的军团去。」" }, kind: "talk", requires: [], leadsTo: "oath_no" }
        ]
      },
      {
        id: "oath_yes",
        row: 7,
        col: -1,
        kind: "outcome",
        label: { zh: "第32团归队（薇德卡线）" },
        requires: [],
        effects: [
          { zh: "第32团重新向王朝宣誓，薇德卡因此有资格出任总督" },
          { zh: "最终防守多一支成建制部队可调度" }
        ],
        links: ["power"],
        options: []
      },
      {
        id: "oath_no",
        row: 7,
        col: 1,
        kind: "outcome",
        label: { zh: "军团不归队（伊兹德里格一侧）" },
        requires: [],
        effects: [
          { zh: "军团没有重新宣誓，薇德卡不能被任命为总督，这条选项直接锁死" },
          { zh: "最终防守少一支成建制部队，其余只是台词差别" }
        ],
        links: ["power"],
        options: []
      },
      {
        id: "power",
        row: 8,
        col: 0,
        kind: "step",
        label: { zh: "战前断电：出战前在牢笼图掐掉两处电源，先后随意。" },
        requires: [],
        effects: [
          { zh: "门桥门锁线路（书标 1/2）" },
          { zh: "北侧特斯拉电塔供电（书标 2/2）" }
        ],
        links: ["mero"],
        jumpUrl: { href: "index.html#location=map:remaining-f04ff0b0a479", label: { zh: "打开地图：牢笼（断电点位）" } },
        options: []
      },
      {
        id: "mero",
        row: 9,
        col: 0,
        kind: "branch",
        label: { zh: "梅罗夫人援手：与拒生花开战前，她提出出手相帮，接不接在这里定。" },
        requires: [{ zh: "与拒生花开战前" }],
        effects: [],
        links: ["mero_accept", "mero_dismiss", "mero_offend"],
        options: [
          { id: "m_accept", label: { zh: "接受她的协助" }, kind: "talk", requires: [], leadsTo: "mero_accept" },
          { id: "m_dismiss", label: { zh: "打发走，但不撕破脸" }, kind: "talk", requires: [], leadsTo: "mero_dismiss" },
          { id: "m_offend", label: { zh: "拒绝她的提议" }, kind: "talk", requires: [], leadsTo: "mero_offend" }
        ]
      },
      {
        id: "mero_accept",
        row: 10,
        col: -1,
        kind: "outcome",
        label: { zh: "梅罗夫人参战" },
        requires: [],
        effects: [
          { zh: "她带人参与这一战" },
          { zh: "态度上的差别，不改后续选择与结局" }
        ],
        links: ["nest"],
        options: []
      },
      {
        id: "mero_dismiss",
        row: 10,
        col: 1,
        kind: "outcome",
        label: { zh: "打发走，没撕破脸" },
        requires: [],
        effects: [
          { zh: "她带人离开，双方没有结怨" },
          { zh: "态度上的差别，不改后续选择与结局" }
        ],
        links: ["nest"],
        options: []
      },
      {
        id: "mero_offend",
        row: 10,
        col: 2,
        kind: "outcome",
        label: { zh: "得罪梅罗家族" },
        requires: [],
        effects: [
          { zh: "拒绝提议，梅罗家族记下这笔" },
          { zh: "态度上的差别，不改后续选择与结局" }
        ],
        links: ["nest"],
        options: []
      },
      {
        id: "nest",
        row: 11,
        col: 0,
        kind: "branch",
        label: { zh: "拒生花之巢：巢口两条路、三种打法。共生体受伤花也同伤，伤害还会给花回血；它怕火。" },
        requires: [{ zh: "已到巢口" }],
        effects: [
          { zh: "路线一：那朵花，喷有毒花粉" },
          { zh: "路线二：增生体，喷食肉蝇；先清增生体再打花更稳" }
        ],
        links: ["battle_fire", "battle_bio", "battle_legion"],
        jumpUrl: { href: "index.html#location=map:remaining-8b70d7f4c5d3", label: { zh: "打开地图：拒生花之巢" } },
        options: [
          { id: "b_fire", label: { zh: "火攻：烧根系，毁天然护甲" }, kind: "kill", requires: [], leadsTo: "battle_fire" },
          { id: "b_bio", label: { zh: "生化灭杀酊剂：雾化瘫痪异兽神经" }, kind: "kill", requires: [{ zh: "已拿到基因士配方" }], leadsTo: "battle_bio" },
          { id: "b_legion", label: { zh: "第32团正面强攻" }, kind: "kill", requires: [], leadsTo: "battle_legion" }
        ]
      },
      {
        id: "battle_fire",
        row: 12,
        col: -1,
        kind: "outcome",
        label: { zh: "火攻收场" },
        requires: [],
        effects: [
          { zh: "烧掉绵延数里的根系，也烧掉沿途几个定居点，编年史记为焚毁之地" },
          { zh: "殖民地发展受损；总督、首席战士人选与第四章结局都不变" }
        ],
        links: ["tomb"],
        options: []
      },
      {
        id: "battle_bio",
        row: 12,
        col: 1,
        kind: "outcome",
        label: { zh: "生化收场" },
        requires: [],
        effects: [
          { zh: "酊剂雾化后瘫痪异兽神经，己方伤亡最小" },
          { zh: "编年史没有单独条目，后续选择与结局不变" }
        ],
        links: ["tomb"],
        options: []
      },
      {
        id: "battle_legion",
        row: 12,
        col: 2,
        kind: "outcome",
        label: { zh: "强攻收场" },
        requires: [],
        effects: [
          { zh: "第32团正面硬推，军团损失惨重、士气低落" },
          { zh: "编年史没有单独条目，后续选择与结局不变" }
        ],
        links: ["tomb"],
        options: []
      },
      {
        id: "tomb",
        row: 13,
        col: 0,
        kind: "step",
        label: { zh: "失落古墓：先祖陨落之地，死灵门与神殿都在这一带。" },
        requires: [{ zh: "拒生花已退回巢穴" }],
        effects: [
          { zh: "拿到先祖宝剑" },
          { zh: "开放日记与死灵处理两条支线" }
        ],
        links: ["diary"],
        jumpUrl: { href: "index.html#location=map:remaining-7515c92f7de0", label: { zh: "打开地图：失落古墓" } },
        options: []
      },
      {
        id: "diary",
        row: 14,
        col: 0,
        kind: "branch",
        label: { zh: "灵能者日记：在塞贝里安墓穴附近找到，写日记的人正是被薇德卡引着向虚空呼喊、把拒生花引到牢笼的那个灵能者。" },
        requires: [],
        effects: [],
        links: ["diary_give", "diary_hide"],
        options: [
          { id: "d_give", label: { zh: "交给伊兹德里格·巴托什斯基" }, kind: "talk", requires: [], leadsTo: "diary_give" },
          { id: "d_hide", label: { zh: "压下这件事" }, kind: "talk", requires: [], leadsTo: "diary_hide" }
        ]
      },
      {
        id: "diary_give",
        row: 15,
        col: -1,
        kind: "outcome",
        label: { zh: "日记上交" },
        requires: [],
        effects: [
          { zh: "日记交到伊兹德里格手里，灵能者的线索随他处置" },
          { zh: "不影响后续选择与结局" }
        ],
        links: ["necron"],
        options: []
      },
      {
        id: "diary_hide",
        row: 15,
        col: 1,
        kind: "outcome",
        label: { zh: "压下日记" },
        requires: [],
        effects: [
          { zh: "你压下日记，同时握住伊兹德里格的把柄" },
          { zh: "不影响后续选择与结局" }
        ],
        links: ["necron"],
        options: []
      },
      {
        id: "necron",
        row: 16,
        col: 0,
        kind: "branch",
        label: { zh: "死灵处理：神殿与墓穴里的死灵怎么收，编年史按选择记不同条目。" },
        requires: [{ zh: "神殿线已开" }],
        effects: [],
        links: ["necro_kill", "necro_trick", "necro_warp"],
        options: [
          { id: "n_kill", label: { zh: "全部杀光" }, kind: "kill", requires: [], leadsTo: "necro_kill" },
          { id: "n_trick", label: { zh: "让死灵自相残杀" }, kind: "talk", requires: [], leadsTo: "necro_trick" },
          { id: "n_warp", label: { zh: "在神殿引亚空间" }, kind: "talk", requires: [{ zh: "异端路线已开" }], leadsTo: "necro_warp" }
        ]
      },
      {
        id: "necro_kill",
        row: 17,
        col: -1,
        kind: "outcome",
        label: { zh: "死灵清光" },
        requires: [],
        effects: [
          { zh: "编年史记下杀光所有死灵、杀掉凯旋的死灵" },
          { zh: "扎尔科夫不再有钢铁异形出没，神殿里的技术线索随之中断" }
        ],
        links: ["governor"],
        options: []
      },
      {
        id: "necro_trick",
        row: 17,
        col: 1,
        kind: "outcome",
        label: { zh: "借刀杀人" },
        requires: [],
        effects: [
          { zh: "编年史记下让死灵自相残杀" },
          { zh: "己方不损兵，神殿与死灵遗骸还能继续利用" }
        ],
        links: ["governor"],
        options: []
      },
      {
        id: "necro_warp",
        row: 17,
        col: 2,
        kind: "outcome",
        label: { zh: "引亚空间（异端）" },
        requires: [{ zh: "异端路线已开" }],
        effects: [
          { zh: "编年史记下神殿引亚空间、划为隔离区、炸毁神殿" },
          { zh: "神殿被封或炸毁，殖民地记一笔异端污点" }
        ],
        links: ["governor"],
        options: []
      },

      // —— 总督任命：人选卡紧接其总督结局 ——
      {
        id: "governor",
        row: 18,
        col: 0,
        kind: "branch",
        label: { zh: "任命总督：殖民地归入王朝后，在两个人选里挑；也可以不点名，把这件事交给梅罗夫人。" },
        requires: [{ zh: "殖民地已归入王朝" }],
        effects: [],
        links: ["gov_vedka", "gov_izh", "gov_mero"],
        options: [
          { id: "g_vedka", label: { zh: "把治理权交给薇德卡·杜纳芙斯卡" }, kind: "give", requires: [{ zh: "第32团已重新宣誓" }], leadsTo: "gov_vedka" },
          { id: "g_izh", label: { zh: "任命伊兹德里格为总督上校" }, kind: "give", requires: [], leadsTo: "gov_izh" },
          { id: "g_mero", label: { zh: "不点名，交给梅罗夫人推举" }, kind: "give", requires: [], leadsTo: "gov_mero" }
        ]
      },
      {
        id: "gov_vedka",
        row: 19,
        col: -1,
        kind: "outcome",
        label: { zh: "薇德卡总督（左车道）" },
        requires: [{ zh: "第32团已重新宣誓" }],
        effects: [
          { zh: "治理权交给军需官上尉薇德卡·杜纳芙斯卡" },
          { zh: "最终防守东侧主门由她主持；第四章按她是否背叛分成两种结局" }
        ],
        links: ["v_gov_loyal", "v_gov_bad"],
        options: []
      },
      {
        id: "gov_izh",
        row: 19,
        col: 1,
        kind: "outcome",
        label: { zh: "伊兹德里格总督（右车道）" },
        requires: [],
        effects: [
          { zh: "任命伊兹德里格·巴托什斯基为总督上校" },
          { zh: "最终防守东北圣堂方向由他主持；第四章按他是否背叛分成两种结局" }
        ],
        links: ["i_gov_loyal", "i_gov_bad"],
        options: []
      },
      {
        id: "gov_mero",
        row: 19,
        col: 3,
        kind: "outcome",
        label: { zh: "不点名，梅罗夫人推举" },
        requires: [],
        effects: [{ zh: "总督落到雅努尔身上，结局只有短治与铁腕两种" }],
        links: ["j_short", "j_iron"],
        options: []
      },
      {
        id: "v_gov_loyal",
        row: 20,
        col: -2,
        kind: "end",
        label: { zh: "薇德卡总督 · 未背叛" },
        requires: [{ zh: "薇德卡任总督，第四章未背叛" }],
        effects: [{ zh: "以总督身份统治扎尔科夫到晚年，建立新的贵族王朝；铁腕压住新晋贵族，也为王朝赢得盟友。" }],
        links: [],
        options: []
      },
      {
        id: "v_gov_bad",
        row: 20,
        col: -1,
        kind: "end",
        label: { zh: "薇德卡总督 · 背叛" },
        requires: [{ zh: "薇德卡任总督，第四章背叛" }],
        effects: [{ zh: "挡住混沌入侵七年，信念被一点点蚕食；第七年末失踪，随后以独眼、满身溃疡的绝望魔女身份出现，劝人背弃神皇。" }],
        links: [],
        options: []
      },
      {
        id: "i_gov_loyal",
        row: 20,
        col: 1,
        kind: "end",
        label: { zh: "伊兹德里格总督 · 未背叛" },
        requires: [{ zh: "伊兹德里格任总督，第四章未背叛" }],
        effects: [{ zh: "推行极端孤立政策，只效忠神皇与舰长；麾下士兵凶悍之名传遍扩区。" }],
        links: [],
        options: []
      },
      {
        id: "i_gov_bad",
        row: 20,
        col: 2,
        kind: "end",
        label: { zh: "伊兹德里格总督 · 背叛" },
        requires: [{ zh: "伊兹德里格任总督，第四章背叛" }],
        effects: [{ zh: "发动扩区最血腥的行星级叛乱，弃守牢笼、退入森林游击九个月，最后被麾下绝望的士兵割下头颅献给新主。" }],
        links: [],
        options: []
      },
      {
        id: "j_short",
        row: 20,
        col: 3,
        kind: "end",
        label: { zh: "雅努尔 · 短治" },
        requires: [{ zh: "总督由梅罗夫人自行推举" }],
        effects: [{ zh: "务实却毫无远见，成了别人野心与阴谋的牺牲品。" }],
        links: [],
        options: []
      },
      {
        id: "j_iron",
        row: 20,
        col: 4,
        kind: "end",
        label: { zh: "雅努尔 · 铁腕" },
        requires: [{ zh: "总督由梅罗夫人自行推举" }],
        effects: [{ zh: "尝到权力后不肯放手，铁腕统治一辈子，觊觎位置的人血溅当场。" }],
        links: [],
        options: []
      },

      // —— 首席战士任命：人选卡紧接其首席战士结局 ——
      {
        id: "legate",
        row: 21,
        col: 0,
        kind: "branch",
        label: { zh: "任命首席战士：两个候选互斥——薇德卡或伊兹德里格。" },
        requires: [],
        effects: [],
        links: ["leg_vedka", "leg_izh"],
        options: [
          { id: "l_vedka", label: { zh: "任命薇德卡为首席战士" }, kind: "give", requires: [], leadsTo: "leg_vedka" },
          { id: "l_izh", label: { zh: "任命伊兹德里格为首席战士" }, kind: "give", requires: [], leadsTo: "leg_izh" }
        ]
      },
      {
        id: "leg_vedka",
        row: 22,
        col: -1,
        kind: "outcome",
        label: { zh: "首席战士锁定薇德卡（左车道）" },
        requires: [],
        effects: [{ zh: "薇德卡出任首席战士，结局按善终、狂热改造、战死分成三种" }],
        links: ["v_leg_peace", "v_leg_fanatic", "v_leg_dead"],
        options: []
      },
      {
        id: "leg_izh",
        row: 22,
        col: 1,
        kind: "outcome",
        label: { zh: "首席战士锁定伊兹德里格（右车道）" },
        requires: [],
        effects: [{ zh: "伊兹德里格出任首席战士，结局按战死成圣徒、善终、混沌路线、军团线分成四种" }],
        links: ["i_leg_saint", "i_leg_old", "i_leg_chaos", "i_leg_legion"],
        options: []
      },
      {
        id: "v_leg_peace",
        row: 23,
        col: -2,
        kind: "end",
        label: { zh: "薇德卡首席战士 · 善终" },
        requires: [{ zh: "薇德卡任首席战士" }],
        effects: [{ zh: "服役数十年，最后死在手术台上——安装植入物维系残破身躯时出了事。" }],
        links: [],
        options: []
      },
      {
        id: "v_leg_fanatic",
        row: 23,
        col: -1,
        kind: "end",
        label: { zh: "薇德卡首席战士 · 狂热改造" },
        requires: [{ zh: "薇德卡任首席战士，走狂热版本" }],
        effects: [{ zh: "重伤后被擢为执旗手，战旗永久嫁接到脊椎上，靠喉部音阵传颂王朝荣耀。" }],
        links: [],
        options: []
      },
      {
        id: "i_leg_saint",
        row: 23,
        col: 1,
        kind: "end",
        label: { zh: "伊兹德里格首席战士 · 战死成圣徒" },
        requires: [{ zh: "伊兹德里格任首席战士，战死" }],
        effects: [{ zh: "阵亡后被尊为圣徒，肖像成了圣物，念他的名字就能抵御异端侵蚀。" }],
        links: [],
        options: []
      },
      {
        id: "i_leg_old",
        row: 23,
        col: 2,
        kind: "end",
        label: { zh: "伊兹德里格首席战士 · 善终" },
        requires: [{ zh: "伊兹德里格任首席战士，善终" }],
        effects: [{ zh: "统领到暮年，重伤残疾后辞去高职，回扎尔科夫操练军士，留下军人血脉。" }],
        links: [],
        options: []
      },
      {
        id: "v_leg_dead",
        row: 24,
        col: -1,
        kind: "end",
        label: { zh: "薇德卡首席战士 · 战死" },
        requires: [{ zh: "薇德卡任首席战士，战死" }],
        effects: [{ zh: "亚空间怪物冲上甲板，她为护住手无寸铁的人战死，被母星人民记作殉道者。" }],
        links: [],
        options: []
      },
      {
        id: "i_leg_chaos",
        row: 24,
        col: 1,
        kind: "end",
        label: { zh: "伊兹德里格首席战士 · 混沌路线" },
        requires: [{ zh: "伊兹德里格任首席战士，走混沌路线" }],
        effects: [{ zh: "成了王朝混沌随从里最骇人的野兽，嗜血成性。" }],
        links: [],
        options: []
      },
      {
        id: "i_leg_legion",
        row: 24,
        col: 2,
        kind: "end",
        label: { zh: "伊兹德里格首席战士 · 军团线" },
        requires: [{ zh: "伊兹德里格任首席战士，军团线收尾" }],
        effects: [{ zh: "第32团唯一忠诚部队由他亲率；挽救分裂军团失败时，他下令解散。" }],
        links: [],
        options: []
      },

      // —— 抗命处置：只在伊兹德里格身居要职又当面顶撞后触发 ——
      {
        id: "disobey",
        row: 25,
        col: 0,
        kind: "branch",
        label: { zh: "伊兹德里格抗命：他被任命为总督或首席战士之后，在对峙中当面顶撞、威胁长官、公然抗命；这时由你处置他，三种方式。" },
        requires: [
          { zh: "伊兹德里格已被任命为总督或首席战士" },
          { zh: "对峙中他当面顶撞、威胁长官，公然抗命" }
        ],
        effects: [],
        links: ["dis_exile", "dis_exec", "dis_demote"],
        options: [
          { id: "x_exile", label: { zh: "流放维博斯六号星" }, kind: "punish", requires: [], leadsTo: "dis_exile" },
          { id: "x_exec", label: { zh: "处决" }, kind: "punish", requires: [], leadsTo: "dis_exec" },
          { id: "x_demote", label: { zh: "降职成列兵" }, kind: "punish", requires: [], leadsTo: "dis_demote" }
        ]
      },
      {
        id: "dis_exile",
        row: 26,
        col: 1,
        kind: "outcome",
        label: { zh: "流放" },
        requires: [],
        effects: [
          { zh: "判决终身流放维博斯六号星，他从此退出扎尔科夫线" },
          { zh: "总督或首席战士的位置空出来" }
        ],
        links: ["defense"],
        options: []
      },
      {
        id: "dis_exec",
        row: 26,
        col: 2,
        kind: "outcome",
        label: { zh: "处决" },
        requires: [],
        effects: [
          { zh: "以分裂帝国、对泰拉抗命不遵、背弃誓言的罪名处决他" },
          { zh: "殖民地失去原总督上校；第四章不再出现他的叛乱线" }
        ],
        links: ["defense"],
        options: []
      },
      {
        id: "dis_demote",
        row: 26,
        col: 3,
        kind: "outcome",
        label: { zh: "降职列兵" },
        requires: [],
        effects: [
          { zh: "上校降为列兵，他留在军团但失去权力" },
          { zh: "之后的对话按降职版本走" }
        ],
        links: ["defense"],
        options: []
      },
      {
        id: "defense",
        row: 27,
        col: 0,
        kind: "step",
        label: { zh: "牢笼最终防守：拒生花群总攻，东侧主门归杜纳芙斯卡，东北圣堂归巴托什斯基。" },
        requires: [],
        effects: [{ zh: "薇德卡若死在这一战，牢笼防线直接崩" }],
        links: ["ch4"],
        options: []
      },
      {
        id: "ch4",
        row: 28,
        col: 0,
        kind: "step",
        label: { zh: "第四章回扎尔科夫：殖民地保持忠诚，总督结局走未背叛版本；打上叛徒总督标记，就走背叛版本。" },
        requires: [{ zh: "第四章已开启" }],
        effects: [
          { zh: "忠诚：殖民地按和平线收尾" },
          { zh: "背叛：叛徒总督标记，结局换成背叛版本" }
        ],
        links: [],
        options: []
      }
    ]
  }
];
