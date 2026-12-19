/* 科摩罗 · 裂隙「天灾」三连遭遇与书页分支树。
   所有选项均取自 MisteriousStalker_bookevent 原文；只保留计数与发武器相关节点。 */
window.KORONUS_STORY_TREES_COMMORRAGH = [
{
  "meta": {
    "id": "commorragh-scourge-v2",
    "title": {
      "zh": "科摩罗 · 裂隙「天灾」",
      "en": "Commorragh · The Scourge"
    },
    "subtitle": {
      "zh": "三连遭遇 · 全部选项与计数 / 检定",
      "en": "Three encounters · All choices"
    },
    "nodeIds": [
      "start",
      "first",
      "second",
      "second_fly",
      "second_stim",
      "third",
      "book_open",
      "opt_wait",
      "opt_act",
      "book_p1",
      "opt_ally",
      "opt_aware",
      "opt_flee",
      "book_p10",
      "opt_direct",
      "opt_crowd",
      "opt_weapon",
      "book_p35",
      "opt_crowd2",
      "opt_chaos",
      "opt_run2",
      "book_p60",
      "opt_trap",
      "opt_wall",
      "opt_pounce",
      "book_final",
      "opt_str",
      "opt_ws",
      "opt_med",
      "opt_ths",
      "threshold",
      "weapon",
      "no_weapon"
    ],
    "mapIds": [
      "commorragh",
      "remaining-5c8e034e526a"
    ],
    "note": {
      "zh": "前两次只播放跑路动画；第三次进入书页事件。所有选项按原文单独成卡，绿色标计数 +1，红色标计数 −1，金色标检定。最终必须把计数做到 8–20，并通过对应最终检定，才会发放「极乐湮灭」。"
    },
    "legend": {
      "start": {
        "zh": "起始"
      },
      "step": {
        "zh": "书页"
      },
      "branch": {
        "zh": "选项 / 分支"
      },
      "end": {
        "zh": "结果"
      }
    },
    "ui": {
      "requiresLabel": {
        "zh": "检定需求"
      },
      "modeZh": {
        "zh": "中文"
      },
      "modeEn": {
        "zh": "English"
      },
      "modeBoth": {
        "zh": "对照"
      },
      "fit": {
        "zh": "适应窗口"
      },
      "linkMode": {
        "zh": "连线模式"
      },
      "linkHint": {
        "zh": "点起点 → 点终点建立连线；再点同一对可删除"
      },
      "reset": {
        "zh": "重置位置"
      }
    }
  },
  "nodes": [
    {
      "id": "start",
      "row": 0,
      "col": 0,
      "kind": "start",
      "label": {
        "zh": "科摩罗 · 裂隙：天灾「血羽」加斯哈瑞会连续三次找上行商浪人。前两次只俯冲、杀猎物、注射兴奋剂后飞走；第三次才把行商浪人拖进书页事件（PPT）。"
      },
      "requires": [],
      "effects": [
        {
          "zh": "触发地图：科摩罗、裂隙"
        },
        {
          "zh": "第三次前提：任务目标「与血伶人交谈」已开始"
        },
        {
          "zh": "书页以天灾第一人称叙述，用选项 + 检定推进"
        }
      ],
      "badge": null,
      "links": [
        "first"
      ],
      "options": []
    },
    {
      "id": "first",
      "row": 1,
      "col": 0,
      "kind": "step",
      "label": {
        "zh": "第一次出场 · 裂隙第一段：天灾杀死一名猎物后飞走"
      },
      "requires": [],
      "effects": [
        {
          "zh": "动画：击杀路人 → 起飞离开；不会进入书页"
        },
        {
          "zh": "第一次出场事件完成：计数 +1"
        },
        {
          "zh": "地图坐标约 (819.6, 637.6)"
        }
      ],
      "badge": {
        "zh": "完成 +1",
        "tone": "plus"
      },
      "links": [
        "second"
      ],
      "options": []
    },
    {
      "id": "second",
      "row": 2,
      "col": 0,
      "kind": "step",
      "label": {
        "zh": "第二次出场 · 裂隙第二段：两个互斥的跑路变体"
      },
      "requires": [],
      "effects": [
        {
          "zh": "两段动画二选一，都只是跑路，不改变计数"
        },
        {
          "zh": "下一节点再进入第三段书页"
        }
      ],
      "badge": null,
      "links": [
        "second_fly",
        "second_stim"
      ],
      "options": []
    },
    {
      "id": "second_fly",
      "row": 3,
      "col": 0,
      "kind": "branch",
      "label": {
        "zh": "变体一：俯冲后直接飞走"
      },
      "requires": [],
      "effects": [
        {
          "zh": "天灾俯冲后直接飞走；只演出。"
        },
        {
          "zh": "地图坐标约 (618.1, 96.8)"
        }
      ],
      "badge": null,
      "links": [
        "third"
      ],
      "options": []
    },
    {
      "id": "second_stim",
      "row": 3,
      "col": 1,
      "kind": "branch",
      "label": {
        "zh": "变体二：先注射兴奋剂，再飞走"
      },
      "requires": [],
      "effects": [
        {
          "zh": "天灾注射兴奋剂后飞走；只演出。"
        },
        {
          "zh": "地图坐标约 (424.6, 600.5)"
        }
      ],
      "badge": null,
      "links": [
        "third"
      ],
      "options": []
    },
    {
      "id": "third",
      "row": 4,
      "col": 0,
      "kind": "step",
      "label": {
        "zh": "第三次出场 · 裂隙第三段：进入触发区后开启书页"
      },
      "requires": [
        {
          "zh": "任务目标「与血伶人交谈」已开始"
        }
      ],
      "effects": [
        {
          "zh": "走到触发区 → 开始对话 → 进入书页事件"
        }
      ],
      "badge": null,
      "links": [
        "book_open"
      ],
      "options": []
    },
    {
      "id": "book_open",
      "row": 5,
      "col": 1,
      "kind": "step",
      "label": {
        "zh": "书页开场：天灾在高塔上盯上了猎物"
      },
      "requires": [],
      "effects": [
        {
          "zh": "计数器起始为 5"
        },
        {
          "zh": "计数 +1：第一次出场完成、察觉通过、意志通过、伺服颅骨群、机械獒犬、饮酒通过"
        },
        {
          "zh": "计数 −1：召唤同伴，以及各段检定失败"
        },
        {
          "zh": "最终检定难度按计数：7–20 简单 / 5–6 普通 / 3–4 困难 / 0–2 不可能"
        }
      ],
      "badge": null,
      "links": [
        "opt_wait",
        "opt_act"
      ],
      "options": []
    },
    {
      "id": "opt_wait",
      "row": 6,
      "col": 0,
      "kind": "branch",
      "label": {
        "zh": "但我决定先等待片刻，再仔细观察一下猎物。"
      },
      "requires": [],
      "effects": [
        {
          "zh": "循环回本页；不改变计数"
        }
      ],
      "badge": null,
      "links": [
        "book_open"
      ],
      "options": []
    },
    {
      "id": "opt_act",
      "row": 6,
      "col": 2,
      "kind": "branch",
      "label": {
        "zh": "我动手了！"
      },
      "requires": [],
      "effects": [
        {
          "zh": "进入第一页；不改变计数"
        }
      ],
      "badge": null,
      "links": [
        "book_p1"
      ],
      "options": []
    },
    {
      "id": "book_p1",
      "row": 7,
      "col": 1,
      "kind": "step",
      "label": {
        "zh": "第一页：猎物发现了天灾"
      },
      "requires": [],
      "effects": [
        {
          "zh": "三个选项都会回到本页，可重复选择；只有「突然开始逃跑」离开"
        },
        {
          "zh": "召唤同伴：计数 −1"
        },
        {
          "zh": "寻找身影：察觉通过 +1"
        }
      ],
      "badge": null,
      "links": [
        "opt_ally",
        "opt_aware",
        "opt_flee"
      ],
      "options": []
    },
    {
      "id": "opt_ally",
      "row": 8,
      "col": 0,
      "kind": "branch",
      "label": {
        "zh": "……召唤同伴一起帮忙。"
      },
      "requires": [],
      "effects": [
        {
          "zh": "计数 −1；回到本页"
        }
      ],
      "badge": {
        "zh": "计数 −1",
        "tone": "minus"
      },
      "links": [
        "book_p1"
      ],
      "options": []
    },
    {
      "id": "opt_aware",
      "row": 8,
      "col": 1,
      "kind": "branch",
      "label": {
        "zh": "……打算在高耸的尖塔之间找到我的身影。"
      },
      "requires": [
        {
          "zh": "检定：察觉 普通 −30"
        }
      ],
      "effects": [
        {
          "zh": "通过：计数 +1"
        },
        {
          "zh": "失败：不增减"
        },
        {
          "zh": "检定后回到本页"
        }
      ],
      "badge": {
        "zh": "通过 +1",
        "tone": "plus"
      },
      "links": [
        "book_p1"
      ],
      "options": []
    },
    {
      "id": "opt_flee",
      "row": 8,
      "col": 2,
      "kind": "branch",
      "label": {
        "zh": "……突然开始逃跑。"
      },
      "requires": [],
      "effects": [
        {
          "zh": "进入逃跑段；不改变计数"
        }
      ],
      "badge": null,
      "links": [
        "book_p10"
      ],
      "options": []
    },
    {
      "id": "book_p10",
      "row": 9,
      "col": 1,
      "kind": "step",
      "label": {
        "zh": "猎物冲进街道：选择逃跑方式"
      },
      "requires": [],
      "effects": [
        {
          "zh": "三条路线都有两档检定"
        },
        {
          "zh": "任一检定失败：计数 −1；通过不增减"
        }
      ],
      "badge": null,
      "links": [
        "opt_direct",
        "opt_crowd",
        "opt_weapon"
      ],
      "options": []
    },
    {
      "id": "opt_direct",
      "row": 10,
      "col": 0,
      "kind": "branch",
      "label": {
        "zh": "……沿着最直接、最容易预测的路线逃跑，希望自己还能撑得住。"
      },
      "requires": [
        {
          "zh": "检定：坚韧 普通 +15 / 困难 −20（源码同挂两档）"
        }
      ],
      "effects": [
        {
          "zh": "任一失败：计数 −1"
        },
        {
          "zh": "通过：不增减，进入第二段追逐"
        }
      ],
      "badge": {
        "zh": "失败 −1",
        "tone": "minus"
      },
      "links": [
        "book_p35"
      ],
      "options": []
    },
    {
      "id": "opt_crowd",
      "row": 10,
      "col": 1,
      "kind": "branch",
      "label": {
        "zh": "……使用周围的路人当做掩护，试图溜走。"
      },
      "requires": [
        {
          "zh": "检定：敏捷 普通 +15 / 困难 −20（源码同挂两档）"
        }
      ],
      "effects": [
        {
          "zh": "任一失败：计数 −1"
        },
        {
          "zh": "通过：不增减，进入第二段追逐"
        }
      ],
      "badge": {
        "zh": "失败 −1",
        "tone": "minus"
      },
      "links": [
        "book_p35"
      ],
      "options": []
    },
    {
      "id": "opt_weapon",
      "row": 10,
      "col": 2,
      "kind": "branch",
      "label": {
        "zh": "……从地上抄起别人的武器，胡乱还击。"
      },
      "requires": [
        {
          "zh": "检定：枪械 普通 +15 / 困难 −20（源码同挂两档）"
        }
      ],
      "effects": [
        {
          "zh": "任一失败：计数 −1"
        },
        {
          "zh": "通过：不增减，进入第二段追逐"
        }
      ],
      "badge": {
        "zh": "失败 −1",
        "tone": "minus"
      },
      "links": [
        "book_p35"
      ],
      "options": []
    },
    {
      "id": "book_p35",
      "row": 11,
      "col": 1,
      "kind": "step",
      "label": {
        "zh": "第二段追逐：天灾追进街道"
      },
      "requires": [],
      "effects": [
        {
          "zh": "自动检定：意志 普通 +15"
        },
        {
          "zh": "通过：计数 +1；失败：不增减"
        }
      ],
      "badge": {
        "zh": "意志通过 +1",
        "tone": "plus"
      },
      "links": [
        "opt_crowd2",
        "opt_chaos",
        "opt_run2"
      ],
      "options": []
    },
    {
      "id": "opt_crowd2",
      "row": 12,
      "col": 0,
      "kind": "branch",
      "label": {
        "zh": "……利用无关的路人来对付我。"
      },
      "requires": [
        {
          "zh": "检定：胁迫 普通 −30 / 困难 −60（源码同挂两档）"
        }
      ],
      "effects": [
        {
          "zh": "任一失败：计数 −1"
        },
        {
          "zh": "通过：不增减，进入死胡同"
        }
      ],
      "badge": {
        "zh": "失败 −1",
        "tone": "minus"
      },
      "links": [
        "book_p60"
      ],
      "options": []
    },
    {
      "id": "opt_chaos",
      "row": 12,
      "col": 1,
      "kind": "branch",
      "label": {
        "zh": "……制造了一场混乱，挡住了我的去路。"
      },
      "requires": [
        {
          "zh": "检定：技术使用 普通 −30 / 困难 −60（源码同挂两档）"
        }
      ],
      "effects": [
        {
          "zh": "任一失败：计数 −1"
        },
        {
          "zh": "通过：不增减，进入死胡同"
        }
      ],
      "badge": {
        "zh": "失败 −1",
        "tone": "minus"
      },
      "links": [
        "book_p60"
      ],
      "options": []
    },
    {
      "id": "opt_run2",
      "row": 12,
      "col": 2,
      "kind": "branch",
      "label": {
        "zh": "……以熟练的动作继续逃跑，就仿佛是在这里生活了一辈子一样。"
      },
      "requires": [
        {
          "zh": "检定：知识（异形） 困难 −60"
        }
      ],
      "effects": [
        {
          "zh": "失败：计数 −1"
        },
        {
          "zh": "通过：不增减，进入死胡同"
        }
      ],
      "badge": {
        "zh": "失败 −1",
        "tone": "minus"
      },
      "links": [
        "book_p60"
      ],
      "options": []
    },
    {
      "id": "book_p60",
      "row": 13,
      "col": 1,
      "kind": "step",
      "label": {
        "zh": "死胡同：天灾把猎物逼入绝境"
      },
      "requires": [],
      "effects": [
        {
          "zh": "队伍带伺服颅骨群：固定 +1"
        },
        {
          "zh": "否则自动检定：饮酒 困难 −60；通过 +1，失败不增减"
        },
        {
          "zh": "之后选择最后一轮躲避方式"
        }
      ],
      "badge": {
        "zh": "伺服颅骨 / 饮酒通过 +1",
        "tone": "plus"
      },
      "links": [
        "opt_trap",
        "opt_wall",
        "opt_pounce"
      ],
      "options": []
    },
    {
      "id": "opt_trap",
      "row": 14,
      "col": 0,
      "kind": "branch",
      "label": {
        "zh": "……看起来没有任何防备，于是我发起了攻击，却没有注意到它设下的陷阱。"
      },
      "requires": [
        {
          "zh": "检定：爆破 不可能 −80"
        }
      ],
      "effects": [
        {
          "zh": "失败：计数 −1"
        },
        {
          "zh": "通过：不增减，进入最终页"
        }
      ],
      "badge": {
        "zh": "失败 −1",
        "tone": "minus"
      },
      "links": [
        "book_final"
      ],
      "options": []
    },
    {
      "id": "opt_wall",
      "row": 14,
      "col": 1,
      "kind": "branch",
      "label": {
        "zh": "……可猎物却根本不在我预料的地方。它已经爬上了墙壁，随后大吼一声，朝我扑了过来。"
      },
      "requires": [
        {
          "zh": "检定：运动 不可能 −80"
        }
      ],
      "effects": [
        {
          "zh": "失败：计数 −1"
        },
        {
          "zh": "通过：不增减，进入最终页"
        }
      ],
      "badge": {
        "zh": "失败 −1",
        "tone": "minus"
      },
      "links": [
        "book_final"
      ],
      "options": []
    },
    {
      "id": "opt_pounce",
      "row": 14,
      "col": 2,
      "kind": "branch",
      "label": {
        "zh": "……朝我猛扑过来。我以为猎物已经放弃了挣扎，但随后才意识到，它的行动早有预谋，但为时已晚。"
      },
      "requires": [
        {
          "zh": "检定：逻辑 不可能 −80"
        }
      ],
      "effects": [
        {
          "zh": "失败：计数 −1"
        },
        {
          "zh": "通过：不增减，进入最终页"
        }
      ],
      "badge": {
        "zh": "失败 −1",
        "tone": "minus"
      },
      "links": [
        "book_final"
      ],
      "options": []
    },
    {
      "id": "book_final",
      "row": 15,
      "col": 1,
      "kind": "step",
      "label": {
        "zh": "最终页：近身肉搏"
      },
      "requires": [],
      "effects": [
        {
          "zh": "这一步不再增减计数"
        },
        {
          "zh": "四条路线各有一个最终检定；通过后还要看计数是否在 8–20"
        }
      ],
      "badge": null,
      "links": [
        "opt_str",
        "opt_ws",
        "opt_med",
        "opt_ths"
      ],
      "options": []
    },
    {
      "id": "opt_str",
      "row": 16,
      "col": 0,
      "kind": "branch",
      "label": {
        "zh": "……以蛮力进行反击，试图打断我脆弱的骨头，折断我的关节。"
      },
      "requires": [
        {
          "zh": "检定：力量；按计数取档 +50 / +15 / −10 / −20"
        }
      ],
      "effects": [
        {
          "zh": "通过：进入结算"
        },
        {
          "zh": "失败：没有武器"
        }
      ],
      "badge": {
        "zh": "最终检定",
        "tone": "check"
      },
      "links": [
        "threshold"
      ],
      "options": []
    },
    {
      "id": "opt_ws",
      "row": 16,
      "col": 1,
      "kind": "branch",
      "label": {
        "zh": "……抄起我挂在腰带上的利刃，对准了我的喉咙。"
      },
      "requires": [
        {
          "zh": "检定：武器技能；按计数取档 +50 / +15 / −10 / −20"
        }
      ],
      "effects": [
        {
          "zh": "通过：进入结算"
        },
        {
          "zh": "失败：没有武器"
        }
      ],
      "badge": {
        "zh": "最终检定",
        "tone": "check"
      },
      "links": [
        "threshold"
      ],
      "options": []
    },
    {
      "id": "opt_med",
      "row": 16,
      "col": 2,
      "kind": "branch",
      "label": {
        "zh": "……以外科手术般的精度，对我的弱点发起攻击。"
      },
      "requires": [
        {
          "zh": "检定：医疗；按计数取档 +0 / −30 / −50 / −60"
        }
      ],
      "effects": [
        {
          "zh": "通过：进入结算"
        },
        {
          "zh": "失败：没有武器"
        }
      ],
      "badge": {
        "zh": "最终检定",
        "tone": "check"
      },
      "links": [
        "threshold"
      ],
      "options": []
    },
    {
      "id": "opt_ths",
      "row": 16,
      "col": 3,
      "kind": "branch",
      "label": {
        "zh": "……让我朝它靠过去，随后死死地将我箍在怀里，打算赶在我将它撕成碎片之前先把我掐死。"
      },
      "requires": [
        {
          "zh": "检定：坚韧；按计数取档 +50 / +15 / −10 / −20"
        }
      ],
      "effects": [
        {
          "zh": "通过：进入结算"
        },
        {
          "zh": "失败：没有武器"
        }
      ],
      "badge": {
        "zh": "最终检定",
        "tone": "check"
      },
      "links": [
        "threshold"
      ],
      "options": []
    },
    {
      "id": "threshold",
      "row": 17,
      "col": 1,
      "kind": "branch",
      "label": {
        "zh": "结算：最终检定通过，且计数在 8–20？"
      },
      "requires": [],
      "effects": [
        {
          "zh": "是：发放极乐湮灭"
        },
        {
          "zh": "否：不发放"
        },
        {
          "zh": "计数卡在 7 时，检定已是简单档，但仍然拿不到武器"
        }
      ],
      "badge": {
        "zh": "8–20 + 检定",
        "tone": "check"
      },
      "links": [
        "weapon",
        "no_weapon"
      ],
      "options": []
    },
    {
      "id": "weapon",
      "row": 18,
      "col": 0,
      "kind": "end",
      "label": {
        "zh": "获得「极乐湮灭」"
      },
      "requires": [],
      "effects": [
        {
          "zh": "武器直接进背包，不在尸体上"
        },
        {
          "zh": "原文：「精致的碎片卡宾枪，重量很轻，由科摩罗空中的猛禽“天灾”使用。如今，它的主人换成了更加强大的人。」"
        },
        {
          "zh": "数量 1、自动鉴定、不装备"
        }
      ],
      "badge": {
        "zh": "获得武器",
        "tone": "plus"
      },
      "links": [],
      "options": []
    },
    {
      "id": "no_weapon",
      "row": 18,
      "col": 2,
      "kind": "end",
      "label": {
        "zh": "没有「极乐湮灭」"
      },
      "requires": [],
      "effects": [
        {
          "zh": "计数低于 8，或最终检定失败"
        },
        {
          "zh": "尸体照样显示；武器本来就不在尸体掉落表里"
        },
        {
          "zh": "源码里没有随机掉率"
        }
      ],
      "badge": {
        "zh": "没有武器",
        "tone": "minus"
      },
      "links": [],
      "options": []
    }
  ]
}
];
