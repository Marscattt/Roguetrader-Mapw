/* DLC1《虚空之影》第二章任务「鲜血的洗礼」攻略向剧情树（合并版）。
   前半段按任务目标链查案，后半段在星语者礼拜堂指派灵能护法；
   可行护法路径在仪式合流，后续目标链一致。判定条件与利润因子代价取自对话选项条件与动作。
   正文只写操作步骤与分支差异；原生物品 / 装备效果不在卡片内展开。 */
window.KORONUS_STORY_TREES_DLC1 = [
  {
    "meta": {
      "id": "dlc1-void-shadows",
      "title": { "zh": "DLC1 · 虚空之影 · 鲜血的洗礼" },
      "subtitle": { "zh": "第二章 · 前半查案，后半灵能护法" },
      "systemId": "dlc1",
      "nodeIds": [
        "start", "lead", "direct", "watch", "wait", "corpse", "cogitator",
        "interrogate_gwedon", "hrotko", "gwedon_real", "vizsier", "weisz",
        "choose", "idira", "heinrix", "rt", "herimon", "herimon_arrive",
        "vistenza", "none", "abort", "ritual", "plasma", "clues", "nije",
        "ambush", "interrogate", "crypt", "crypt_search", "patriarch"
      ],
      "mapIds": [ "remaining-3d8aee1b045b" ],
      "note": {
        "zh": "前半段顺着干尸、沉思者日志、审讯与对质推进查案；后半段威茨要求心灵感应系灵能者护法。四条可行路径只改变出场人物与演出，仪式之后的目标链完全一致。标注的前提与利润因子消耗，均取自对话选项的显示条件与动作。"
      },
      "legend": {
        "start": { "zh": "起点" },
        "step": { "zh": "步骤" },
        "branch": { "zh": "抉择" },
        "end": { "zh": "收束" }
      },
      "ui": {
        "requiresLabel": { "zh": "前提" },
        "modeZh": { "zh": "中文" },
        "modeEn": { "zh": "English" },
        "modeBoth": { "zh": "对照" },
        "fit": { "zh": "适应窗口" },
        "linkMode": { "zh": "连线模式" },
        "linkHint": { "zh": "点起点 → 点终点建立连线；再点同一对可删除" },
        "reset": { "zh": "重置位置" }
      }
    },
    "nodes": [
      {
        "id": "start",
        "row": 0,
        "col": 0,
        "kind": "start",
        "label": { "zh": "行商浪人的浴室被人灌满了鲜血，必须把罪犯绳之以法。" },
        "requires": [],
        "effects": [
          { "zh": "接任务「鲜血的洗礼」" },
          { "zh": "第二章 · 虚空之影" }
        ],
        "links": [ "lead" ],
        "options": []
      },
      {
        "id": "lead",
        "row": 1,
        "col": 0,
        "kind": "branch",
        "label": { "zh": "开局选择你对调查的介入方式；只决定谁主导问话，证据链与后续流程相同。" },
        "requires": [],
        "effects": [
          { "zh": "三个选项对应任务的三个开局目标，最终汇入同一条查案链" }
        ],
        "links": [ "direct", "watch", "wait" ],
        "options": [
          {
            "id": "opt_direct",
            "label": { "zh": "指导调查过程" },
            "kind": "talk",
            "requires": [],
            "leadsTo": "direct"
          },
          {
            "id": "opt_watch",
            "label": { "zh": "旁观调查过程" },
            "kind": "talk",
            "requires": [],
            "leadsTo": "watch"
          },
          {
            "id": "opt_wait",
            "label": { "zh": "等待调查结果" },
            "kind": "talk",
            "requires": [],
            "leadsTo": "wait"
          }
        ]
      },
      {
        "id": "direct",
        "row": 2,
        "col": -1,
        "kind": "step",
        "label": { "zh": "亲自到军官甲板听取执法者报告，全程主导问询。" },
        "requires": [],
        "effects": [ { "zh": "目标：指导调查过程" } ],
        "links": [ "corpse" ],
        "options": []
      },
      {
        "id": "watch",
        "row": 2,
        "col": 0,
        "kind": "step",
        "label": { "zh": "亲临军官甲板旁听，由执法者与随从主导问询。" },
        "requires": [],
        "effects": [ { "zh": "目标：旁观调查过程" } ],
        "links": [ "corpse" ],
        "options": []
      },
      {
        "id": "wait",
        "row": 2,
        "col": 1,
        "kind": "step",
        "label": { "zh": "派出执法者追查，在军官甲板食堂等待戒律大师的报告。" },
        "requires": [],
        "effects": [ { "zh": "目标：等待调查结果" } ],
        "links": [ "corpse" ],
        "options": []
      },
      {
        "id": "corpse",
        "row": 3,
        "col": 0,
        "kind": "step",
        "label": { "zh": "先检查天体仪附近悬浮平台上的那具干尸。" },
        "requires": [
          { "zh": "医疗 / 知识（异形）/ 知识（帝国）" }
        ],
        "effects": [
          { "zh": "有人刻意隐瞒受害者的身份和死因" },
          { "zh": "脖子上的纹身：嘴巴长着阀门的骷髅，编号 SP-246-01" },
          { "zh": "凶手熟悉帝国信仰，不是单纯的变种人信徒" }
        ],
        "links": [ "cogitator" ],
        "options": []
      },
      {
        "id": "cogitator",
        "row": 4,
        "col": 0,
        "kind": "step",
        "label": { "zh": "用尸体上的个人编码，调取维护室主沉思者的日志，确认受害者身份。" },
        "requires": [
          { "zh": "科技使用" }
        ],
        "effects": [
          { "zh": "受害者遇害当天曾和工友戈登一起工作" },
          { "zh": "戈登等嫌疑人关押在天体仪附近的大厅，由赫洛卡上尉监视" }
        ],
        "links": [ "interrogate_gwedon" ],
        "options": []
      },
      {
        "id": "interrogate_gwedon",
        "row": 5,
        "col": 0,
        "kind": "step",
        "label": { "zh": "审讯戈登。嫌疑人亚特反咬一口，称有人逼他说谎。" },
        "requires": [],
        "effects": [ { "zh": "目标：审讯戈登" } ],
        "links": [ "hrotko" ],
        "options": []
      },
      {
        "id": "hrotko",
        "row": 6,
        "col": 0,
        "kind": "step",
        "label": { "zh": "对质赫洛卡：依次亮出血衣合成外套、打人的戒指、被拿走的沉思者通行证三条证据。" },
        "requires": [],
        "effects": [
          { "zh": "当众要求所有执法者取出外套，唯独赫洛卡不肯交出" },
          { "zh": "戒指伤人与通行证失窃都指向同一个人" }
        ],
        "links": [ "gwedon_real" ],
        "options": []
      },
      {
        "id": "gwedon_real",
        "row": 7,
        "col": 0,
        "kind": "step",
        "label": { "zh": "认出眼前是真正的管道员戈登，对质他往浴缸里放血的指使。" },
        "requires": [],
        "effects": [
          { "zh": "他供出是死亡的仆从授意：按织网者预兆，要用工友奥托的鲜血沐浴" },
          { "zh": "继续追问他是否杀害了变种人工友" }
        ],
        "links": [ "vizsier" ],
        "options": []
      },
      {
        "id": "vizsier",
        "row": 8,
        "col": 0,
        "kind": "step",
        "label": { "zh": "传唤织血罗网宿老，核对他亲手占出的预兆。" },
        "requires": [],
        "effects": [
          { "zh": "占卜称未遭玷污的殉道者将灵魂与躯体献给不朽怀抱" },
          { "zh": "污秽汹涌而来，扑向神选的方舟之主" }
        ],
        "links": [ "weisz" ],
        "options": []
      },
      {
        "id": "weisz",
        "row": 9,
        "col": 0,
        "kind": "step",
        "label": { "zh": "前往星语者礼拜堂找唱诗大师威茨；这位心灵感应者可以追踪叛徒的思想痕迹。" },
        "requires": [],
        "effects": [ { "zh": "目标：与唱诗大师威茨谈谈" } ],
        "links": [ "choose" ],
        "jumpUrl": {
          "href": "index.html#location=map:remaining-3d8aee1b045b",
          "label": { "zh": "打开地图：星语者礼拜堂" }
        },
        "options": []
      },
      {
        "id": "choose",
        "row": 10,
        "col": 0,
        "kind": "branch",
        "label": { "zh": "仪式需要一名心灵感应系灵能者护法。威茨原来的学徒艾德琳已死，可选人选如下；各条路的前提、代价与后果不同，可行路径在仪式合流。" },
        "requires": [],
        "effects": [
          { "zh": "标注的前提与利润因子消耗，取自选项的显示条件与动作" },
          { "zh": "海因里希、体面方式两条是死路或退回，不能担任护法" }
        ],
        "links": [ "idira", "heinrix", "rt", "herimon", "vistenza", "none", "abort" ],
        "options": [
          {
            "id": "opt_idira",
            "label": { "zh": "「伊迪拉怎么样？」" },
            "kind": "talk",
            "requires": [],
            "tag": "需伊迪拉在队",
            "leadsTo": "idira"
          },
          {
            "id": "opt_heinrix",
            "label": { "zh": "「海因里希是位灵能者，他可以帮忙。」" },
            "kind": "talk",
            "requires": [],
            "tag": "需海因里希在队",
            "leadsTo": "heinrix"
          },
          {
            "id": "opt_rt",
            "label": { "zh": "「我可以帮助你举行仪式。」" },
            "kind": "talk",
            "requires": [],
            "tag": "需灵能者起源＋已点心灵感应",
            "leadsTo": "rt"
          },
          {
            "id": "opt_herimon",
            "label": { "zh": "「你刚提到侍奉温特斯凯尔的强大灵能者，他叫什么名字？」" },
            "kind": "talk",
            "requires": [],
            "tag": "须先问过「这仪式为什么让你担忧」",
            "leadsTo": "herimon"
          },
          {
            "id": "opt_vistenza",
            "label": { "zh": "「替我联系加努斯总督维丝坦萨·维亚特，把她叫过来。」" },
            "kind": "talk",
            "requires": [],
            "tag": "需维亚特仍在加努斯执政",
            "leadsTo": "vistenza"
          },
          {
            "id": "opt_none",
            "label": { "zh": "「我没时间给你找助手，威茨。立刻举行仪式。」" },
            "kind": "block",
            "requires": [],
            "leadsTo": "none"
          },
          {
            "id": "opt_abort",
            "label": { "zh": "「这件事情我得再考虑考虑。」" },
            "kind": "out",
            "requires": [],
            "leadsTo": "abort"
          }
        ]
      },
      {
        "id": "idira",
        "row": 11,
        "col": -3,
        "kind": "step",
        "label": { "zh": "威茨起初怒斥她是「女巫」；坚持任命之后，他才改口放人。" },
        "requires": [
          { "zh": "伊迪拉在队" }
        ],
        "effects": [
          { "zh": "坚持任命：「我相信伊迪拉……这件事情没得商量」→ 他同意「把您的女巫带过来吧」" },
          { "zh": "后果：走伊迪拉专用过场，她本人也要一起扛亚空间的冲击" },
          { "zh": "后果：解锁成就「早就警告过你」" },
          { "zh": "利润因子：无消耗" }
        ],
        "links": [ "ritual" ],
        "options": []
      },
      {
        "id": "heinrix",
        "row": 11,
        "col": -4,
        "kind": "step",
        "label": { "zh": "威茨拒绝：海因里希是生物系灵能者，不擅心灵感应，也不懂如何在仪式期间保护其他灵能者。" },
        "requires": [],
        "effects": [
          { "zh": "此路不通，只能退回上一步重选" },
          { "zh": "海因里希本人不会因此受伤，也不掉好感" }
        ],
        "links": [ "choose" ],
        "options": []
      },
      {
        "id": "rt",
        "row": 11,
        "col": -2,
        "kind": "step",
        "label": { "zh": "舰长本人护法。威茨先推托不敢拿你的生命冒险，条件齐全才同意。" },
        "requires": [
          { "zh": "起源：受认可的灵能者" },
          { "zh": "天赋：已点出心灵感应" }
        ],
        "effects": [
          { "zh": "缺任一条件：他只说「我需要一名懂心灵感应的合适灵能者」，选项不成立" },
          { "zh": "条件齐全：出现「让我来帮你吧，准备举行仪式」，他随即同意「那就这么办吧」" },
          { "zh": "后果：仪式由舰长本人护法，走舰长专用场景" },
          { "zh": "利润因子：无消耗" }
        ],
        "links": [ "ritual" ],
        "options": []
      },
      {
        "id": "herimon",
        "row": 11,
        "col": 0,
        "kind": "branch",
        "label": { "zh": "赫瑞蒙是经验丰富的心灵系灵能者，但他主人绝不放人；要把他弄上船，得先解决带走方式。" },
        "requires": [
          { "zh": "须先在对话里问过「这个仪式为什么让你这么担忧？」" }
        ],
        "effects": [
          { "zh": "前两条能成，第三条等于取消仪式" }
        ],
        "links": [ "herimon_arrive", "choose" ],
        "options": [
          {
            "id": "opt_kidnap",
            "label": { "zh": "「我认识几个擅长绑票的熟人，开价也相当合理。」" },
            "kind": "talk",
            "requires": [],
            "tag": "需犯罪者背景 · 0 花费",
            "leadsTo": "herimon_arrive"
          },
          {
            "id": "opt_pay",
            "label": { "zh": "「花钱雇专业人员安排他逃出来。」" },
            "kind": "talk",
            "requires": [],
            "tag": "−3 利润因子",
            "leadsTo": "herimon_arrive"
          },
          {
            "id": "opt_polite",
            "label": { "zh": "「还是用更体面的方式来解决问题吧。」" },
            "kind": "out",
            "requires": [],
            "tag": "取消仪式",
            "leadsTo": "choose"
          }
        ]
      },
      {
        "id": "herimon_arrive",
        "row": 12,
        "col": 0,
        "kind": "step",
        "label": { "zh": "赫瑞蒙上船，向你鞠躬待命。" },
        "requires": [],
        "effects": [
          { "zh": "目标转为：等待灵能者到来；他到船之后才能开仪式，期间可以先办别的事" },
          { "zh": "利润因子：走绑票 0，走雇人 −3" }
        ],
        "links": [ "ritual" ],
        "options": []
      },
      {
        "id": "vistenza",
        "row": 11,
        "col": 1,
        "kind": "step",
        "label": { "zh": "威茨先质疑维亚特并非灵能者；坚持信任之后，她从加努斯赶来。" },
        "requires": [
          { "zh": "第二章后维亚特仍在加努斯执政（未决裂、未处决）" }
        ],
        "effects": [
          { "zh": "她自带上古手稿里的符号，擅自画进保护符文；威茨当场称其为「来自另一个世界的邪恶力量」" },
          { "zh": "后果：仪式撑过去；威茨事后称靠帝皇恩典幸存，知识的海洋下存在危险暗流" },
          { "zh": "后果：日志记为「你为维亚特总督提供了星语者，供她举行邪恶仪式」" },
          { "zh": "利润因子：无消耗" }
        ],
        "links": [ "ritual" ],
        "options": []
      },
      {
        "id": "none",
        "row": 11,
        "col": 2,
        "kind": "step",
        "label": { "zh": "威茨暴怒：这场仪式会断送这艘船，也断送你的王朝。" },
        "requires": [],
        "effects": [
          { "zh": "可以举起武器或强令压下，他会照办" },
          { "zh": "后果：整场仪式没有任何灵能护法，护法席位空着，走无人护法场景" },
          { "zh": "利润因子：无消耗" }
        ],
        "links": [ "ritual" ],
        "options": []
      },
      {
        "id": "abort",
        "row": 11,
        "col": 3,
        "kind": "end",
        "label": { "zh": "放弃搜查叛乱分子，结束这条查案线。" },
        "requires": [],
        "effects": [
          { "zh": "若只是说「再考虑考虑」，只是回到选择列表，随时可以反悔" },
          { "zh": "若明确放弃：指派灵能者目标判失败，任务隐藏失败项同时触发，查案线就此收尾" }
        ],
        "links": [],
        "options": []
      },
      {
        "id": "ritual",
        "row": 13,
        "col": -1,
        "kind": "step",
        "label": { "zh": "仪式果然出了意外；必须不惜一切代价保护好唱诗大师，否则所有人都难逃一死。" },
        "requires": [],
        "effects": [
          { "zh": "目标：参加仪式 → 保护唱诗大师" },
          { "zh": "四条可行护法路径在此合流：只改出场人物与演出，后续目标链完全一致" }
        ],
        "links": [ "plasma" ],
        "options": []
      },
      {
        "id": "plasma",
        "row": 14,
        "col": -1,
        "kind": "step",
        "label": { "zh": "威茨在幻象里看见一条虫子吞掉一颗恒星——腐化潜伏在飞船的等离子驱动室。" },
        "requires": [],
        "effects": [ { "zh": "目标：搜查等离子驱动室" } ],
        "links": [ "clues" ],
        "options": []
      },
      {
        "id": "clues",
        "row": 15,
        "col": -1,
        "kind": "step",
        "label": { "zh": "在小房间内搜出叛徒留下的证据：画着可疑符号的古老藏匿处、神秘纸条或古怪武器；拿到的物件都拿给领班尼杰看。" },
        "requires": [],
        "effects": [ { "zh": "目标：寻找叛徒的痕迹" } ],
        "links": [ "nije" ],
        "options": []
      },
      {
        "id": "nije",
        "row": 16,
        "col": -1,
        "kind": "step",
        "label": { "zh": "问领班尼杰：像星星前面有条巨蛇的符号，他是否见过。" },
        "requires": [],
        "effects": [
          { "zh": "商定在藏匿处附近设伏，等嫌疑人回来查看" }
        ],
        "links": [ "ambush" ],
        "options": []
      },
      {
        "id": "ambush",
        "row": 17,
        "col": -1,
        "kind": "step",
        "label": { "zh": "控火大师命手下在藏匿处旁埋伏，突袭回探的嫌疑人。" },
        "requires": [],
        "effects": [ { "zh": "目标：伏击嫌疑犯" } ],
        "links": [ "interrogate" ],
        "options": []
      },
      {
        "id": "interrogate",
        "row": 18,
        "col": -1,
        "kind": "step",
        "label": { "zh": "等离子驱动室的破坏分子被捕，在驱动室接受审讯；行商浪人本人必须在场。" },
        "requires": [],
        "effects": [ { "zh": "目标：审讯破坏分子" } ],
        "links": [ "crypt" ],
        "options": []
      },
      {
        "id": "crypt",
        "row": 19,
        "col": -1,
        "kind": "step",
        "label": { "zh": "犯人供出同伙藏在王朝地下墓穴；那里只对领主舰长的私人随行人员开放，需你亲自开门放执法者进入。" },
        "requires": [],
        "effects": [ { "zh": "目标：前往舰船的地下墓穴" } ],
        "links": [ "crypt_search" ],
        "options": []
      },
      {
        "id": "crypt_search",
        "row": 20,
        "col": -1,
        "kind": "step",
        "label": { "zh": "叛徒躲在黑暗之中，彻底搜查地下墓穴。" },
        "requires": [],
        "effects": [ { "zh": "目标：调查地下墓穴" } ],
        "links": [ "patriarch" ],
        "options": []
      },
      {
        "id": "patriarch",
        "row": 21,
        "col": -1,
        "kind": "end",
        "label": { "zh": "幻象中的邪恶身影出现了。消灭这个变种人，铲除古怪的邪恶教派。" },
        "requires": [],
        "effects": [
          { "zh": "目标：杀死怪物的首领" },
          { "zh": "基因窃取者的阴谋被揭穿，彻底化为齑粉" }
        ],
        "links": [],
        "options": []
      }
    ]
  }
];
