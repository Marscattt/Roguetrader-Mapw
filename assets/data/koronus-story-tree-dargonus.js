/* 达戈努斯 · 第二章章末「寝宫密谈」剧情树（大审判官卡尔卡扎与审判庭图章）。
   全部内容取自游戏原生蓝图：
     - 对话 Ceremony_InquisitorTruth_dialogue = 14d7cb67d01046198290cd0ef820904d
     - 计数器 InquisitirMercyCounter   = a6df9a4a738147bc85a217aff510b612
     - 三色图章 Cue_0057 / Cue_0058 / Cue_0059（阈值 0 / -1 / 兜底）
     - etude InaquisitorMeeting = 6c6efca812914ecda1095e0fa4491955 → 传送点
       RogueTraderPalacePeaceful_Palacel_ThroneRoom（m_Area 02e31edd59054fd79a12ea0293f30660）
   与地图 landing-02e31edd5905（室内宫廷）的 NPC「希维尔·卡尔卡扎」共享同一份数据。 */
window.KORONUS_STORY_TREES_DARGONUS = [
  {
    "meta": {
      "id": "dargonus-ch2-ceremony",
      "title": {
        "zh": "继任颂典",
        "en": "Magnae Accessio"
      },
      "subtitle": {
        "zh": "第二章章末 · 两位同伴与四大家族献礼",
        "en": "End of Chapter 2 · Two companions and the four houses' gifts"
      },
      "systemId": "mundus-valancius-dargonus",
      "mapIds": [
        "landing-02e31edd5905"
      ],
      "order": 0,
      "generatedFrom": "D:/rt-bp/blueprints_RT.json",
      "sources": {
        "dialogues": {
          "guests1": "64ddeef83d5e4798868fee6ead7b143e",
          "guests2": "f6568024db4248349aa1a49b6e02536b",
          "winterscaleChorda": "d28ba2af962541068c9d98307f4823ed",
          "factotumChancellorReport": "1ebd542d9ba94793a66b2186b5930ba0"
        },
        "companionAnswers": {
          "Yrliet": "14b5e8d213964c59acce6af9fc287b4e",
          "Abelard": "9bc08fd70fce4a71810609941462a3a4",
          "Heinrix": "1eeb4c176d2c4ca8a72c02d4386e2941",
          "Idira": "a8f2d701c4f94375a367b262d9539222",
          "Argenta": "e7ddd118c2ad4e4bbd7d90b42d215c3a",
          "Jae": "f91915e555d947fdbd15849807b3f20d",
          "Cassia": "03dc69f84f9b42dca4e4cc70ba31a34a",
          "Pasqal": "13ae246beba64f8ea2cf43c63e1058f1",
          "Kibellah": "8a73e3f214cf4f07a58af0ad06aea0b6",
          "Solomorn": "0996873cf5f847b1a911981339394b1f",
          "Eogann": "093199f06bb849faac4cf11ff8025538",
          "Stella": "0f44397a550f440db695c7b23524a8a9"
        },
        "traits": {
          "Cassia": "ea8e3f5654ac4f4c95fc65f6a6b1dd69",
          "Jae": "03ef39047fa343a9996461210eb9ef23",
          "Yrliet": "9a0554fdb0ac4529b76318b5e803a865",
          "GaprakTradeEnvoy": "95449eb6ab6346388c4ab664a540b1db"
        },
        "houseFlags": {
          "VerserianStand": "61e7abf82bae470ebfe94bc5eebc5eee",
          "GaprakStand": "c996374e5ee24e2e92c2e8224d4dadaf",
          "DrivesteamStand": "ca248c5e7c3d44b6ac3dff0c7465e8ea",
          "ZaurbekStand": "758b72a0c7024a5d8ba2f10d80deb42f"
        }
      },
      "note": {
        "zh": "结论：继任典礼最多选两位同伴站在身边。每位出场同伴给一项永久殖民地特性；卡西娅、婕伊、伊莉耶特还分别给导航者洞察、卡斯巴利卡声望、异形科技，且都按当前殖民地数量逐座结算（每座触发一次），以后每新建一座殖民地还会再触发。典礼对话本身没有同伴直接发货物；货物要到第三章初的总管报告，按四大家族好感是否达到 3 结算。",
        "en": "Two companions at most can stand beside you. Each grants a permanent colony trait; Cassia, Jae, and Yrliet additionally grant Navigator Insight, Kasballica reputation, and Xenotech, each resolved once per colony and again for every later colony. No companion directly grants cargo in the ceremony; cargo is awarded at the start of Chapter 3 by the Chancellor's report if a house's favour reaches 3."
      },
      "legend": {
        "start": {
          "zh": "起始",
          "en": "Start"
        },
        "step": {
          "zh": "主线步骤",
          "en": "Main step"
        },
        "branch": {
          "zh": "剧情分支",
          "en": "Branch"
        },
        "outcome": {
          "zh": "结局",
          "en": "Outcome"
        },
        "end": {
          "zh": "收束",
          "en": "Converge"
        }
      },
      "ui": {
        "requiresLabel": {
          "zh": "前提",
          "en": "Requires"
        },
        "modeZh": {
          "zh": "中文",
          "en": "中文"
        },
        "modeEn": {
          "zh": "English",
          "en": "English"
        },
        "modeBoth": {
          "zh": "双语对照",
          "en": "Bilingual"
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
          "zh": "第二章章末 · 继任颂典",
          "en": "End of Chapter 2 · Magnae Accessio"
        },
        "requires": [],
        "effects": [
          {
            "zh": "在达戈努斯的继任颂典上，从随行同伴中挑选最多两位站在你身边。",
            "en": "At the Magnae Accessio on Dargonus, choose up to two companions to stand beside you."
          },
          {
            "zh": "第一席与第二席效果相同；同一个同伴不能重复占两席。也可以选“一个人就够了”或“我不需要任何人陪伴”提前结束。",
            "en": "Both places grant the same effect; the same companion cannot take both. You may also stop early with “One is enough” or “I need no one”."
          }
        ],
        "links": [
          "companion_slots"
        ],
        "options": []
      },
      {
        "id": "companion_slots",
        "row": 1,
        "col": 0,
        "kind": "branch",
        "label": {
          "zh": "同伴出场：最多两位，每位只结算一次",
          "en": "Companion attendance: up to two, each resolved once"
        },
        "requires": [
          {
            "zh": "只有当前随行且可出场的同伴，对应选项才会出现。",
            "en": "Only companions currently available in the party appear as options."
          }
        ],
        "effects": [
          {
            "zh": "出场即获得该同伴对应的永久殖民地特性；特性写入所有现有殖民地，也会附加给之后新建的殖民地。",
            "en": "Attendance grants that companion's permanent colony trait to every current colony and every later colony."
          },
          {
            "zh": "卡西娅、婕伊、伊莉耶特的额外资源写在特性的启动动作里：每个殖民地各执行一次，所以总数 = 基础值 × 当前殖民地数；5 座为 50 洞察 / 15000 声望 / 30 异形科技，6 座为 60 / 18000 / 36。之后每新建一座殖民地还会再结算一次。",
            "en": "Cassia, Jae, and Yrliet have extra resources in the trait's start action. It runs once per colony, so the total is base × current colonies (50 Insight / 15000 reputation / 30 Xenotech at 5; 60 / 18000 / 36 at 6), and every later colony triggers it again."
          },
          {
            "zh": "阿贝拉德、帕斯卡、伊奥贡不是固定资源礼包：效率加成写入每座殖民地时，会立刻按该殖民地已完成项目补发一次产量增量（新效率产量 − 原效率产量），之后永久按 10% / 20% 提高产出。wiki 表里的异形科技、补给、人口、武器等数量只是某个存档按已完工项目算出的示例，会随建设进度变化。",
            "en": "Abelard, Pasqal, and Eogann do not grant a fixed resource bundle: when the efficiency trait is added to each colony, the game immediately grants the difference in output for every finished project (new output minus old output), then permanently raises output by 10% / 20%. The resource amounts listed on the wiki are only one save's sample based on finished projects and change with colony progress."
          }
        ],
        "links": [
          "cassia",
          "jae",
          "yrliet",
          "abelard",
          "argenta",
          "eogann",
          "heinrix",
          "idira",
          "kibellah",
          "pasqal",
          "solomorn",
          "stella"
        ],
        "options": []
      },
      {
        "id": "cassia",
        "row": 2,
        "col": -1,
        "kind": "branch",
        "label": {
          "zh": "卡西娅 · 奥赛罗家族的忠诚",
          "en": "Cassia · Loyalty of House Orsellio"
        },
        "requires": [
          {
            "zh": "被选为第一席或第二席（最多两位同伴，不可重复占位）。",
            "en": "Chosen for the first or second place (up to two companions; the same companion cannot take both)."
          }
        ],
        "effects": [
          {
            "zh": "获得永久殖民地特性「奥赛罗家族的忠诚」；殖民地奢靡、效率、安全修正均为 0。",
            "en": "Gain the permanent colony trait “Loyalty of House Orsellio”; all colony stat modifiers are 0.",
            "features": [
              {
                "id": "ceremony-cassia"
              }
            ]
          },
          {
            "zh": "额外：导航者洞察 +10 × 当前殖民地数（5 座 50 / 6 座 60；每新建一座再 +10）。",
            "en": "Extra: +10 Navigator Insight × current colonies (50 at 5 / 60 at 6; +10 again for every later colony)."
          }
        ],
        "links": [],
        "options": []
      },
      {
        "id": "jae",
        "row": 2,
        "col": 0,
        "kind": "branch",
        "label": {
          "zh": "婕伊 · 阴影之中的盟友",
          "en": "Jae · Friends From the Shadows"
        },
        "requires": [
          {
            "zh": "被选为第一席或第二席（最多两位同伴，不可重复占位）。",
            "en": "Chosen for the first or second place (up to two companions; the same companion cannot take both)."
          }
        ],
        "effects": [
          {
            "zh": "获得永久殖民地特性「阴影之中的盟友」；殖民地奢靡、效率、安全修正均为 0。",
            "en": "Gain the permanent colony trait “Friends From the Shadows”; all colony stat modifiers are 0.",
            "features": [
              {
                "id": "ceremony-jae"
              }
            ]
          },
          {
            "zh": "额外：卡斯巴利卡声望 +3000 × 当前殖民地数（5 座 15000 / 6 座 18000；每新建一座再 +3000）。",
            "en": "Extra: +3000 Kasballica reputation × current colonies (15000 at 5 / 18000 at 6; +3000 again for every later colony)."
          }
        ],
        "links": [],
        "options": []
      },
      {
        "id": "yrliet",
        "row": 2,
        "col": 1,
        "kind": "branch",
        "label": {
          "zh": "伊莉耶特 · 禁忌的利益",
          "en": "Yrliet · Forbidden Interests"
        },
        "requires": [
          {
            "zh": "被选为第一席或第二席（最多两位同伴，不可重复占位）。",
            "en": "Chosen for the first or second place (up to two companions; the same companion cannot take both)."
          }
        ],
        "effects": [
          {
            "zh": "获得永久殖民地特性「禁忌的利益」；殖民地奢靡、效率、安全修正均为 0。",
            "en": "Gain the permanent colony trait “Forbidden Interests”; all colony stat modifiers are 0.",
            "features": [
              {
                "id": "ceremony-yrliet"
              }
            ]
          },
          {
            "zh": "额外：异形科技资源 +6 × 当前殖民地数（5 座 30 / 6 座 36；每新建一座再 +6）。后续还有专属贵族好感与特性。",
            "en": "Extra: +6 Xenotech × current colonies (30 at 5 / 36 at 6; +6 again for every later colony). Also unlocks a later exclusive noble-favour reward."
          }
        ],
        "links": [
          "followups"
        ],
        "options": []
      },
      {
        "id": "abelard",
        "row": 3,
        "col": -1,
        "kind": "branch",
        "label": {
          "zh": "阿贝拉德 · 老当益壮",
          "en": "Abelard · Old Blood"
        },
        "requires": [
          {
            "zh": "被选为第一席或第二席（最多两位同伴，不可重复占位）。",
            "en": "Chosen for the first or second place (up to two companions; the same companion cannot take both)."
          }
        ],
        "effects": [
          {
            "zh": "获得永久殖民地特性「老当益壮」：殖民地效率 +1。",
            "en": "Gain the permanent colony trait “Old Blood”: colony efficiency +1.",
            "features": [
              {
                "id": "ceremony-abelard"
              }
            ]
          },
          {
            "zh": "效率 +1 相当于产出 +10%：特性写入时立刻按各殖民地已完成项目补发一次产量增量（ceil(原产量×1.1)−原产量），之后永久按 +10% 产出。补发的资源种类和数量取决于当时已完工的项目，不是固定值。",
            "en": "Efficiency +1 equals +10% output: when added, each colony immediately receives the output difference for every finished project (ceil(base × 1.1) − base), and future output is permanently +10%. Resources and amounts depend on finished projects and are not fixed."
          }
        ],
        "links": [],
        "options": []
      },
      {
        "id": "argenta",
        "row": 3,
        "col": 0,
        "kind": "branch",
        "label": {
          "zh": "阿洁塔 · 信仰之人的忠诚",
          "en": "Argenta · Loyalty of the Faithful"
        },
        "requires": [
          {
            "zh": "被选为第一席或第二席（最多两位同伴，不可重复占位）。",
            "en": "Chosen for the first or second place (up to two companions; the same companion cannot take both)."
          }
        ],
        "effects": [
          {
            "zh": "获得永久殖民地特性「信仰之人的忠诚」：殖民地奢靡 +1。",
            "en": "Gain the permanent colony trait “Loyalty of the Faithful”: colony contentment +1.",
            "features": [
              {
                "id": "ceremony-argenta"
              }
            ]
          }
        ],
        "links": [],
        "options": []
      },
      {
        "id": "eogann",
        "row": 3,
        "col": 1,
        "kind": "branch",
        "label": {
          "zh": "伊奥贡 · STC优化",
          "en": "Eogann · STC Optimisation"
        },
        "requires": [
          {
            "zh": "被选为第一席或第二席（最多两位同伴，不可重复占位）。",
            "en": "Chosen for the first or second place (up to two companions; the same companion cannot take both)."
          }
        ],
        "effects": [
          {
            "zh": "获得永久殖民地特性「STC优化」：殖民地奢靡 −1、效率 +2、安全 +1。",
            "en": "Gain the permanent colony trait “STC Optimisation”: colony contentment −1, efficiency +2, security +1.",
            "features": [
              {
                "id": "ceremony-eogann"
              }
            ]
          },
          {
            "zh": "效率 +2 相当于产出 +20%：特性写入时立刻按各殖民地已完成项目补发一次产量增量（ceil(原产量×1.2)−原产量），之后永久按 +20% 产出。补发的资源种类和数量取决于当时已完工的项目，不是固定值。",
            "en": "Efficiency +2 equals +20% output: when added, each colony immediately receives the output difference for every finished project (ceil(base × 1.2) − base), and future output is permanently +20%. Resources and amounts depend on finished projects and are not fixed."
          }
        ],
        "links": [],
        "options": []
      },
      {
        "id": "heinrix",
        "row": 4,
        "col": -1,
        "kind": "branch",
        "label": {
          "zh": "海因里希 · 忠诚之人的守望",
          "en": "Heinrix · Vigil of the Loyal"
        },
        "requires": [
          {
            "zh": "被选为第一席或第二席（最多两位同伴，不可重复占位）。",
            "en": "Chosen for the first or second place (up to two companions; the same companion cannot take both)."
          }
        ],
        "effects": [
          {
            "zh": "获得永久殖民地特性「忠诚之人的守望」：殖民地安全 +2。",
            "en": "Gain the permanent colony trait “Vigil of the Loyal”: colony security +2.",
            "features": [
              {
                "id": "ceremony-heinrix"
              }
            ]
          }
        ],
        "links": [
          "followups"
        ],
        "options": []
      },
      {
        "id": "idira",
        "row": 4,
        "col": 0,
        "kind": "branch",
        "label": {
          "zh": "伊迪拉 · 自由思想者",
          "en": "Idira · Freethinkers"
        },
        "requires": [
          {
            "zh": "被选为第一席或第二席（最多两位同伴，不可重复占位）。",
            "en": "Chosen for the first or second place (up to two companions; the same companion cannot take both)."
          }
        ],
        "effects": [
          {
            "zh": "获得永久殖民地特性「自由思想者」：殖民地奢靡 +2、安全 −1。",
            "en": "Gain the permanent colony trait “Freethinkers”: colony contentment +2, security −1.",
            "features": [
              {
                "id": "ceremony-idira"
              }
            ]
          }
        ],
        "links": [],
        "options": []
      },
      {
        "id": "kibellah",
        "row": 4,
        "col": 1,
        "kind": "branch",
        "label": {
          "zh": "绮贝菈 · 不死之神的呼唤",
          "en": "Kibellah · Call of the Undying One"
        },
        "requires": [
          {
            "zh": "被选为第一席或第二席（最多两位同伴，不可重复占位）。",
            "en": "Chosen for the first or second place (up to two companions; the same companion cannot take both)."
          }
        ],
        "effects": [
          {
            "zh": "获得永久殖民地特性「不死之神的呼唤」：殖民地奢靡 −1、安全 +2。",
            "en": "Gain the permanent colony trait “Call of the Undying One”: colony contentment −1, security +2.",
            "features": [
              {
                "id": "ceremony-kibellah"
              }
            ]
          }
        ],
        "links": [],
        "options": []
      },
      {
        "id": "pasqal",
        "row": 5,
        "col": -1,
        "kind": "branch",
        "label": {
          "zh": "帕斯卡 · 欧姆尼塞亚的赞许",
          "en": "Pasqal · The Omnissiah's Approval"
        },
        "requires": [
          {
            "zh": "被选为第一席或第二席（最多两位同伴，不可重复占位）。",
            "en": "Chosen for the first or second place (up to two companions; the same companion cannot take both)."
          }
        ],
        "effects": [
          {
            "zh": "获得永久殖民地特性「欧姆尼塞亚的赞许」：殖民地效率 +2。",
            "en": "Gain the permanent colony trait “The Omnissiah's Approval”: colony efficiency +2.",
            "features": [
              {
                "id": "ceremony-pasqal"
              }
            ]
          },
          {
            "zh": "效率 +2 相当于产出 +20%：特性写入时立刻按各殖民地已完成项目补发一次产量增量（ceil(原产量×1.2)−原产量），之后永久按 +20% 产出。补发的资源种类和数量取决于当时已完工的项目，不是固定值。",
            "en": "Efficiency +2 equals +20% output: when added, each colony immediately receives the output difference for every finished project (ceil(base × 1.2) − base), and future output is permanently +20%. Resources and amounts depend on finished projects and are not fixed."
          }
        ],
        "links": [
          "followups"
        ],
        "options": []
      },
      {
        "id": "solomorn",
        "row": 5,
        "col": 0,
        "kind": "branch",
        "label": {
          "zh": "索罗蒙 · 帝国法典之声",
          "en": "Solomorn · Voice of the Lex Imperialis"
        },
        "requires": [
          {
            "zh": "被选为第一席或第二席（最多两位同伴，不可重复占位）。",
            "en": "Chosen for the first or second place (up to two companions; the same companion cannot take both)."
          }
        ],
        "effects": [
          {
            "zh": "获得永久殖民地特性「帝国法典之声」：殖民地奢靡 +1、安全 +1。",
            "en": "Gain the permanent colony trait “Voice of the Lex Imperialis”: colony contentment +1, security +1.",
            "features": [
              {
                "id": "ceremony-solomorn"
              }
            ]
          }
        ],
        "links": [],
        "options": []
      },
      {
        "id": "stella",
        "row": 5,
        "col": 1,
        "kind": "branch",
        "label": {
          "zh": "斯特拉 · 信仰之焰",
          "en": "Stella · Flames of Faith"
        },
        "requires": [
          {
            "zh": "被选为第一席或第二席（最多两位同伴，不可重复占位）。",
            "en": "Chosen for the first or second place (up to two companions; the same companion cannot take both)."
          }
        ],
        "effects": [
          {
            "zh": "获得永久殖民地特性「信仰之焰」：殖民地奢靡 +1、效率 −1、安全 +1。",
            "en": "Gain the permanent colony trait “Flames of Faith”: colony contentment +1, efficiency −1, security +1.",
            "features": [
              {
                "id": "ceremony-stella"
              }
            ]
          },
          {
            "zh": "效率 −1 会让各殖民地立刻按已完成项目扣回一次产量差（ceil(原产量)−ceil(原产量×0.9)），之后产出永久 −10%。",
            "en": "Efficiency −1 immediately removes the output difference for every finished project in each colony (ceil(base) − ceil(base × 0.9)), and future output is permanently −10%."
          },
          {
            "zh": "有专属过场演出，但过场本身没有额外奖励动作。",
            "en": "Has an exclusive cutscene, but the cutscene itself grants no extra reward actions."
          }
        ],
        "links": [],
        "options": []
      },
      {
        "id": "followups",
        "row": 6,
        "col": 0,
        "kind": "branch",
        "label": {
          "zh": "出场后的专属后续：只有 3 位同伴多给贵族好感或特性",
          "en": "Exclusive follow-ups: only three companions add noble favour or a trait"
        },
        "requires": [
          {
            "zh": "必须是继任典礼上出场过的对应同伴，并在后续相关对话中出现专属回答。",
            "en": "The companion must have attended the ceremony, and the exclusive answer must appear in the later relevant dialogue."
          }
        ],
        "effects": [
          {
            "zh": "伊莉耶特：专属回答使贾帕克好感 +1，并使所有殖民地获得永久特性「贾帕克家族的贸易代表」（奢靡 +1）。",
            "en": "Yrliet: the exclusive answer grants +1 Gaprak favour and gives all colonies the permanent trait “Traders of House Gaprak” (contentment +1).",
            "features": [
              {
                "id": "gaprak-trade-envoy"
              }
            ]
          },
          {
            "zh": "海因里希：专属回答使苏尔贝克好感 +1，并让所有殖民地安全 +2（直接改殖民地属性，不是新增特性）。",
            "en": "Heinrix: the exclusive answer grants +1 Zaurbek favour and gives all colonies +2 security directly, without adding a trait."
          },
          {
            "zh": "帕斯卡：专属回答使贾帕克好感 +1（额外一次；通用宽恕/追责选项还能另加 +1）。",
            "en": "Pasqal: the exclusive answer grants +1 Gaprak favour (an extra point; the common forgive/accountability option can add another +1)."
          },
          {
            "zh": "其余 9 位同伴在专属后续中没有额外资源、货物或贵族好感效果。",
            "en": "The other nine companions have no exclusive extra resources, cargo, or noble-favour effects in their follow-ups."
          }
        ],
        "links": [
          "common_notes"
        ],
        "options": []
      },
      {
        "id": "common_notes",
        "row": 7,
        "col": 0,
        "kind": "step",
        "label": {
          "zh": "容易误算成同伴专属的通用内容",
          "en": "Common content easily mistaken for companion-exclusive rewards"
        },
        "requires": [],
        "effects": [
          {
            "zh": "科罗达的礼物答谢（化学品 ×4、武器 ×4 殖民地资源）是听过送礼台词后的公共奖励，不要求阿洁塔在场。",
            "en": "The thank-you reward after Koroda's gift (4 Chemicals and 4 Weapons colony resources) is common and does not require Argenta."
          },
          {
            "zh": "阿贝拉德曾孙女的对话里，韦尔森好感 +1、德莱夫斯塔好感 +1 是通用场景；带阿贝拉德只多两句专属台词。",
            "en": "In Abelard's great-granddaughter scene, +1 Verserian and +1 Drivesteam favour are common; bringing Abelard only adds two lines."
          },
          {
            "zh": "四大家族公共献礼、韦尔森家族一百人带来的效率 +1 特性，也都不随带谁出场变化。",
            "en": "The four houses' public gifts and the efficiency +1 trait from the Werserian hundred do not depend on which companion attended."
          },
          {
            "zh": "继任典礼对话中没有任何同伴直接发货物；同伴只给殖民地特性，卡西娅、婕伊、伊莉耶特另有可重复资源或声望，阿贝拉德、帕斯卡、伊奥贡靠效率加成在写入时补发一次产出增量。",
            "en": "No companion directly grants cargo in the ceremony dialogue; companions grant colony traits, with Cassia, Jae, and Yrliet also granting repeatable resources or reputation, while Abelard, Pasqal, and Eogann grant a one-time output difference through their efficiency bonus."
          }
        ],
        "links": [
          "cargo_gate"
        ],
        "options": []
      },
      {
        "id": "cargo_gate",
        "row": 8,
        "col": 0,
        "kind": "branch",
        "label": {
          "zh": "第三章初 · 总管报告：四大家族好感 ≥3 才送货物",
          "en": "Start of Chapter 3 · Chancellor's report: house favour ≥ 3 grants cargo"
        },
        "requires": [
          {
            "zh": "进入第三章初的总管报告对话；开场逐个检查四大家族好感旗标是否在 3～999。",
            "en": "Enter the Chancellor's report dialogue at the start of Chapter 3; it checks each house's favour flag for a value of 3–999."
          },
          {
            "zh": "达标家族各自结算，互不排斥；未达标的家族不给货物。",
            "en": "Each qualifying house is resolved independently; houses below 3 grant nothing."
          }
        ],
        "effects": [
          {
            "zh": "这里才是同伴之外真正的“货物”来源；货物是整箱物资，另有部分殖民地资源或利润因子。",
            "en": "This is the actual source of cargo beyond companions: full crates, plus some colony resources or profit factor."
          },
          {
            "zh": "以下四张卡分别列出各家族好感 ≥3 时的完整奖励。",
            "en": "The four cards below list the full reward for each house at favour ≥ 3."
          }
        ],
        "links": [
          "cargo_verserian",
          "cargo_gaprak",
          "cargo_drivesteam",
          "cargo_zaurbek"
        ],
        "options": []
      },
      {
        "id": "cargo_verserian",
        "row": 9,
        "col": -2,
        "kind": "outcome",
        "label": {
          "zh": "韦尔森：制服、口粮、燃料与人员",
          "en": "Verserian: uniforms, provisions, fuel, and people"
        },
        "requires": [
          {
            "zh": "韦尔森好感 ≥3。",
            "en": "Verserian favour ≥ 3."
          }
        ],
        "effects": [
          {
            "zh": "货物：制服套组、口粮、燃料各 1 箱。",
            "en": "Cargo: 1 crate each of uniforms, provisions, and fuel."
          },
          {
            "zh": "殖民地资源：人民 ×1。",
            "en": "Colony resource: People ×1."
          }
        ],
        "links": [],
        "options": []
      },
      {
        "id": "cargo_gaprak",
        "row": 9,
        "col": -1,
        "kind": "outcome",
        "label": {
          "zh": "贾帕克：机械修会造物与废料",
          "en": "Gaprak: Mechanicus goods and scrap"
        },
        "requires": [
          {
            "zh": "贾帕克好感 ≥3。",
            "en": "Gaprak favour ≥ 3."
          }
        ],
        "effects": [
          {
            "zh": "货物：机械修会造物 2 箱。",
            "en": "Cargo: 2 crates of Mechanicus goods."
          },
          {
            "zh": "额外：废料 +200。",
            "en": "Extra: +200 scrap."
          }
        ],
        "links": [],
        "options": []
      },
      {
        "id": "cargo_drivesteam",
        "row": 9,
        "col": 0,
        "kind": "outcome",
        "label": {
          "zh": "德莱夫斯塔：只给利润因子",
          "en": "Drivesteam: profit factor only"
        },
        "requires": [
          {
            "zh": "德莱夫斯塔好感 ≥3。",
            "en": "Drivesteam favour ≥ 3."
          }
        ],
        "effects": [
          {
            "zh": "利润因子 +3。",
            "en": "Profit factor +3."
          },
          {
            "zh": "不是货物，不增加货舱物资。",
            "en": "Not cargo; adds no cargo hold goods."
          }
        ],
        "links": [],
        "options": []
      },
      {
        "id": "cargo_zaurbek",
        "row": 9,
        "col": 1,
        "kind": "outcome",
        "label": {
          "zh": "苏尔贝克：神圣的礼物与人员",
          "en": "Zaurbek: holy gifts and people"
        },
        "requires": [
          {
            "zh": "苏尔贝克好感 ≥3。",
            "en": "Zaurbek favour ≥ 3."
          }
        ],
        "effects": [
          {
            "zh": "货物：神圣的礼物 3 箱。",
            "en": "Cargo: 3 crates of holy gifts."
          },
          {
            "zh": "殖民地资源：人民 ×3。",
            "en": "Colony resource: People ×3."
          }
        ],
        "links": [],
        "options": []
      },
      {
        "id": "end",
        "row": 10,
        "col": 0,
        "kind": "end",
        "label": {
          "zh": "收束：同伴看特性，货物看四大家族好感",
          "en": "Summary: companions give traits, houses give cargo"
        },
        "requires": [],
        "effects": [
          {
            "zh": "卡西娅 10 洞察、婕伊 3000 声望、伊莉耶特 6 异形科技都要乘当前殖民地数：5 座为 50 / 15000 / 30，6 座为 60 / 18000 / 36；之后每新建一座殖民地再结算一次。",
            "en": "Cassia's 10 Insight, Jae's 3000 reputation, and Yrliet's 6 Xenotech are each multiplied by the current colony count: 50 / 15000 / 30 at 5 colonies, 60 / 18000 / 36 at 6, and each later colony triggers them again."
          },
          {
            "zh": "其余 9 位不给卡西娅、婕伊、伊莉耶特那样的独立资源奖励；其中阿贝拉德、帕斯卡、伊奥贡的效率 +1/+2 会在特性写入时按各殖民地已完成项目立刻补发一次产量增量，并永久提高 10%/20% 产出（具体补发什么资源随存档进度变化，不是 wiki 上的固定数值）。斯特拉效率 −1 则相反：立刻按已完成项目扣回一次产量，并永久降低 10% 产出。",
            "en": "The other nine do not give independent resource rewards like Cassia, Jae, and Yrliet. Abelard, Pasqal, and Eogann give efficiency +1/+2, which immediately grants the output difference for every finished project in each colony and permanently raises output by 10%/20% (the actual resources vary with save progress and are not the fixed numbers on the wiki). Stella's efficiency −1 does the opposite: it immediately removes that output difference from finished projects and permanently lowers output by 10%."
          },
          {
            "zh": "继任典礼没有同伴直接发货物；货物统一在第三章初按四大家族好感是否达到 3 结算。",
            "en": "No companion directly grants cargo in the ceremony; cargo is resolved at the start of Chapter 3 by whether each house's favour reaches 3."
          }
        ],
        "links": [],
        "options": []
      }
    ]
  },
  {
    "meta": {
      "id": "dargonus-ch2-calcazar-signet",
      "title": { "zh": "达戈努斯 · 第二章章末密谈", "en": "Dargonus · End-of-Chapter-2 Private Talk" },
      "subtitle": { "zh": "大审判官卡尔卡扎 · 审判庭三色图章", "en": "Lord Inquisitor Calcazar · The Inquisition's Three Signets" },
      "systemId": "mundus-valancius-dargonus",
      "mapIds": ["landing-02e31edd5905"],
      "order": 1,
      "generatedFrom": "D:/rt-bp/blueprints_RT.json",
      "sources": {
        "dialog": "14d7cb67d01046198290cd0ef820904d",
        "counter": "a6df9a4a738147bc85a217aff510b612",
        "giftCues": [
          "c672f7d42ff842f5819a78ccf772486b",
          "8f77388393af408b8585a875fc46c020"
        ],
        "etude": "6c6efca812914ecda1095e0fa4491955",
        "npcNode": "landing-02e31edd5905-npc-255"
      },
      "note": {
        "zh": "这场对话发生在你自己的寝宫（室内宫廷「王座厅」入口点），不是庭院。图章只有一枚，颜色在送礼那一步一次定死：计数器 0 → 黑章，−1 → 红章，≤ −2 → 白章。",
        "en": "The talk happens in your own quarters (indoor palace throne-room entry point), not the courtyard. You receive exactly one signet; its colour is locked at the gift step: 0 → black, −1 → scarlet, ≤ −2 → white."
      },
      "legend": {
        "start": { "zh": "起始", "en": "Start" },
        "step": { "zh": "主线步骤", "en": "Main step" },
        "branch": { "zh": "剧情分支", "en": "Branch" },
        "outcome": { "zh": "结局", "en": "Outcome" },
        "end": { "zh": "收束", "en": "Converge" }
      },
      "ui": {
        "requiresLabel": { "zh": "前提", "en": "Requires" },
        "modeZh": { "zh": "中文", "en": "中文" },
        "modeEn": { "zh": "English", "en": "English" },
        "modeBoth": { "zh": "双语对照", "en": "Bilingual" }
      }
    },
    "nodes": [
      {
        "id": "start",
        "row": 0,
        "col": 0,
        "kind": "start",
        "label": {
          "zh": "第二章章末 · 大审判官夜闯寝宫",
          "en": "End of Chapter 2 · The Lord Inquisitor enters your quarters"
        },
        "requires": [],
        "effects": [
          { "zh": "开启对话 Ceremony_InquisitorTruth_dialogue（海因里希随行）", "en": "Starts Ceremony_InquisitorTruth_dialogue (Heinrix present)" },
          { "zh": "对话开头执行 UnlockFlag：InquisitirMercyCounter ← 0", "en": "StartActions run UnlockFlag: InquisitirMercyCounter ← 0" }
        ],
        "links": ["counter_reset"],
        "options": []
      },
      {
        "id": "counter_reset",
        "row": 1,
        "col": 0,
        "kind": "step",
        "label": {
          "zh": "计数器被强制归零：场外的加减全部作废",
          "en": "The counter is force-reset: outside deltas are void"
        },
        "requires": [],
        "effects": [
          { "zh": "此前书页事件里对「仁慈」计数器的加减都不再影响本章末判定", "en": "Any earlier book-page deltas no longer affect this scene" },
          { "zh": "本对话内共 12 句台词会各扣 1 点", "en": "Only 12 answers inside this dialogue subtract 1 point each" }
        ],
        "links": ["hub"],
        "options": []
      },
      {
        "id": "hub",
        "row": 2,
        "col": 0,
        "kind": "branch",
        "label": {
          "zh": "卡尔卡扎的三问（按你第二章的作为分支）",
          "en": "Calcazar's three interrogations (branch by your Chapter 2 record)"
        },
        "requires": [],
        "effects": [],
        "links": [],
        "options": [
          { "id": "to_janus", "label": { "zh": "加努斯与维丝坦萨", "en": "Janus and Theodora's pet" }, "kind": "talk", "requires": [], "leadsTo": "janus" },
          { "id": "to_kiava", "label": { "zh": "基亚瓦伽马与异端", "en": "Kiava Gamma and heresy" }, "kind": "talk", "requires": [], "leadsTo": "kiava" },
          { "id": "to_drukhari", "label": { "zh": "科摩罗与黑暗灵族", "en": "Commorragh and the Drukhari" }, "kind": "talk", "requires": [], "leadsTo": "drukhari" }
        ]
      },
      {
        "id": "janus",
        "row": 3,
        "col": 0,
        "kind": "branch",
        "label": {
          "zh": "加努斯线：能不能把维丝坦萨的烂摊子推干净",
          "en": "Janus line: can you wash your hands of Theodora's mess"
        },
        "requires": [],
        "effects": [],
        "links": ["gift"],
        "options": [
          { "id": "j1", "label": { "zh": "「你在说什么疯话！」", "en": "“Have you taken leave of your senses?”" }, "kind": "talk", "requires": [], "leadsTo": "gift", "tag": "计数 −1", "tagTone": "bad" },
          { "id": "j2", "label": { "zh": "「我也一直在思考这件事情……受到了维丝坦萨的影响。」", "en": "“I have wondered the same… she influenced me.”" }, "kind": "talk", "requires": [], "leadsTo": "gift", "tag": "计数 −1", "tagTone": "bad" },
          { "id": "j3", "label": { "zh": "「这样的挑衅实在是让人无法容忍！」", "en": "“This provocation is beyond endurance!”" }, "kind": "talk", "requires": [], "leadsTo": "gift", "tag": "计数 −1", "tagTone": "bad" },
          { "id": "j4", "label": { "zh": "「你有她犯罪的证据吗？」", "en": "“Do you have proof of her crimes?”" }, "kind": "check", "requires": [], "leadsTo": "gift", "tag": "计数 −1", "tagTone": "bad" },
          { "id": "j5", "label": { "zh": "「说我和异形同流合污？简直是胡说八道！」", "en": "“Consorting with xenos? Nonsense!”" }, "kind": "talk", "requires": [], "leadsTo": "gift", "tag": "计数 −1", "tagTone": "bad" },
          { "id": "j6", "label": { "zh": "「任命维丝坦萨的人是西奥多拉，这和我又有什么关系呢？」", "en": "“Theodora appointed her; what is that to me?”" }, "kind": "talk", "requires": [], "leadsTo": "gift", "tag": "计数 −1", "tagTone": "bad" },
          { "id": "j7", "label": { "zh": "「话虽如此，加努斯已经恢复了原本的面貌……我会在那颗行星上建造一座宫殿……」", "en": "“Be that as it may, Janus is restored… I shall build a palace there.”" }, "kind": "talk", "requires": [], "leadsTo": "gift", "tag": "计数 −1", "tagTone": "bad" },
          { "id": "j8", "label": { "zh": "安全项：承认维丝坦萨是王朝污点 / 我一直在监视她 / 我利用她对付更棘手的敌人 / 正因如此我不喜欢她，判决书已签好 / 若真是如此，我愿接受惩罚 / 与异形结盟有先例 / 我有权与异形交易 / 每件工具都有保质期", "en": "Safe: admit she is a stain / I watched her too / I used her against worse foes / I never liked her, the writ is signed / I accept punishment / precedent for xenos pacts / my warrant allows trade / every tool expires" }, "kind": "path", "requires": [], "leadsTo": "gift", "tag": "计数 0", "tagTone": "good" }
        ]
      },
      {
        "id": "kiava",
        "row": 3,
        "col": 1,
        "kind": "branch",
        "label": {
          "zh": "基亚瓦伽马线：铸造世界上的腐化该谁背",
          "en": "Kiava Gamma line: who answers for the forge-world's rot"
        },
        "requires": [],
        "effects": [],
        "links": ["gift"],
        "options": [
          { "id": "k1", "label": { "zh": "「我的王朝是台精密运转的机器……」", "en": "“My dynasty is a finely tuned machine…”" }, "kind": "talk", "requires": [], "leadsTo": "gift", "tag": "计数 −1", "tagTone": "bad" },
          { "id": "k2", "label": { "zh": "「真的吗？这我还是第一次听说……」", "en": "“Truly? This is the first I hear of it…”" }, "kind": "talk", "requires": [], "leadsTo": "gift", "tag": "计数 −1", "tagTone": "bad" },
          { "id": "k3", "label": { "zh": "「这件事情应该让库比斯·德尔菲姆的修会负责……」", "en": "“That is for the Cult of Cubis Delphim to answer…”" }, "kind": "talk", "requires": [], "leadsTo": "gift", "tag": "计数 −1", "tagTone": "bad" },
          { "id": "k4", "label": { "zh": "「我想看看腐化的种子究竟是如何生根发芽的……」", "en": "“I wished to see how the seed of corruption takes root…”" }, "kind": "talk", "requires": [], "leadsTo": "gift", "tag": "计数 −1", "tagTone": "bad" },
          { "id": "k5", "label": { "zh": "安全项：我已尽一切努力铲除异端邪说的种子 / 如果我做错了什么，我愿意忏悔", "en": "Safe: I did all I could to root out heresy / if I erred, I will repent" }, "kind": "path", "requires": [], "leadsTo": "gift", "tag": "计数 0", "tagTone": "good" }
        ]
      },
      {
        "id": "drukhari",
        "row": 3,
        "col": 2,
        "kind": "branch",
        "label": {
          "zh": "黑暗灵族线：你怎么从科摩罗活着回来",
          "en": "Drukhari line: how you walked out of Commorragh alive"
        },
        "requires": [],
        "effects": [],
        "links": ["gift"],
        "options": [
          { "id": "d1", "label": { "zh": "「我还能说什么呢？我只能说，我运气确实好，所以我活了下来。」", "en": "“What can I say? I was lucky, that is all.”" }, "kind": "talk", "requires": [], "leadsTo": "gift", "tag": "计数 −1", "tagTone": "bad" },
          { "id": "d2", "label": { "zh": "安全项：另外三句不扣分的回答（承认代价、强调帝皇庇佑、点到为止）", "en": "Safe: the other three answers (admit the cost, credit the Emperor, say no more)" }, "kind": "path", "requires": [], "leadsTo": "gift", "tag": "计数 0", "tagTone": "good" }
        ]
      },
      {
        "id": "gift",
        "row": 4,
        "col": 1,
        "kind": "outcome",
        "label": {
          "zh": "送礼：按计数器一次定色（0 黑 / −1 红 / ≤ −2 白）",
          "en": "The gift: colour fixed once by the counter (0 black / −1 scarlet / ≤ −2 white)"
        },
        "requires": [
          { "zh": "走到「我想给你一件礼物」这一步（静默推进或选择让海因里希留下都能到达）", "en": "Reach “I have a gift for you” (either silent advance or keeping Heinrix works)" }
        ],
        "effects": [
          { "zh": "Cue_0057：计数器 0～999 → 审判庭的黑色图章 bc66c47a…", "en": "Cue_0057: counter 0–999 → Black Signet bc66c47a…" },
          { "zh": "Cue_0058：计数器 −1～999 → 审判庭的红色图章 37f48484…", "en": "Cue_0058: counter −1–999 → Scarlet Signet 37f48484…" },
          { "zh": "Cue_0059：兜底 → 审判庭的白色图章 76424a17…", "en": "Cue_0059: fallback → White Signet 76424a17…" }
        ],
        "links": ["black"],
        "options": []
      },
      {
        "id": "black",
        "row": 5,
        "col": 1,
        "kind": "outcome",
        "label": {
          "zh": "黑色图章：三问里一句扣分词都不选",
          "en": "Black Signet: pick none of the 12 penalised answers"
        },
        "requires": [
          { "zh": "12 句扣分台词一句都不选（任选 1 句即降为红章，选 2 句及以上降为白章）", "en": "Zero of the 12 penalised lines (1 wrong → scarlet, 2+ → white)" }
        ],
        "effects": [
          { "zh": "收下后进入「我没有理由拒绝这慷慨的馈赠」等选项列表", "en": "Accept via “I see no reason to refuse so generous a gift.”" }
        ],
        "links": ["signets"],
        "options": []
      },
      {
        "id": "signets",
        "row": 6,
        "col": 1,
        "kind": "outcome",
        "label": {
          "zh": "三色图章：按计数得其一",
          "en": "Three signets: the counter picks one"
        },
        "requires": [],
        "effects": [
          { "zh": "三枚都是佩饰，cargoVolumePercent 20：黑章 +40 劝说，红章 +25，白章 +15", "en": "All three are accessories (cargoVolumePercent 20): black +40 Persuasion, scarlet +25, white +15" },
          { "zh": "每枚都附带一次性战斗能力：黑「信条」、红「敕令」、白「命令」，每场战斗限用一次", "en": "Each carries a once-per-combat ability: black Tenet, scarlet Decree, white Command" },
          { "zh": "颜色在送礼那一刻定死，事后不能换；礼物节点选定后才会生成对应物品", "en": "The colour is locked at the gift step; the item is created only after that node" }
        ],
        "items": [
          {
            "uuid": "bc66c47af73e48b4b28c090808213182",
            "name": { "zh": "审判庭的黑色图章", "en": "Black Signet of the Inquisition" },
            "equipmentType": { "zh": "佩饰", "en": "Accessories" }
          },
          {
            "uuid": "37f4848470d943acaf08b7a933d4cf9f",
            "name": { "zh": "审判庭的红色图章", "en": "Scarlet Signet of the Inquisition" },
            "equipmentType": { "zh": "佩饰", "en": "Accessories" }
          },
          {
            "uuid": "76424a17a7504ddfb9b312d681d6e47b",
            "name": { "zh": "审判庭的白色图章", "en": "White Signet of the Inquisition" },
            "equipmentType": { "zh": "佩饰", "en": "Accessories" }
          }
        ],
        "links": ["inquisition_dagger", "commerce_goodwill", "end"],
        "options": []
      },
      {
        "id": "inquisition_dagger",
        "row": 7,
        "col": 0,
        "kind": "branch",
        "label": {
          "zh": "请求加入审判庭：暂未正式入团，但获得审讯官短刀",
          "en": "Ask to join the Inquisition: not accepted yet, but receive the Interrogator's Dagger"
        },
        "requires": [
          {
            "zh": "教条信念达到第二档（内部累计阈值为 45；不是信念等级 45 级）。",
            "en": "Dogma conviction reaches the second display tier (internal cumulative threshold 45; not rank level 45)."
          },
          {
            "zh": "在最终答复中选择单膝跪地，请求成为审判庭的一员；选择后教条信念再 +3。",
            "en": "In the final answers, kneel and ask to be accepted into the Inquisition; the choice adds +3 Dogma conviction."
          }
        ],
        "effects": [
          {
            "zh": "宣誓演出后，卡尔卡扎表示现在还不能正式接受你的誓言，但会把随身短刀交给你。",
            "en": "After the oath cutscene, Calcazar says he cannot formally accept your oath yet, but gives you this dagger."
          },
          {
            "zh": "获得独特近战武器；命中后可迫使目标进行意志抗性检定，失败会被击退并触发借机攻击。",
            "en": "Gain a unique melee weapon. On a hit, the target must pass a Will resistance test or be knocked back and provoke attacks of opportunity."
          }
        ],
        "items": [
          {
            "uuid": "de3c1dc8c47a4d37897a05939dcad47a",
            "name": { "zh": "审讯官短刀", "en": "Interrogator's Dagger" },
            "equipmentType": { "zh": "单手近战武器 · 短刀", "en": "One-handed Melee Weapon · Knife" }
          }
        ],
        "links": ["end"],
        "options": []
      },
      {
        "id": "commerce_goodwill",
        "row": 7,
        "col": 2,
        "kind": "branch",
        "label": {
          "zh": "商业检定：把报酬谈成殖民地永久增益",
          "en": "Commerce check: negotiate a permanent colony boon instead of payment"
        },
        "requires": [
          {
            "zh": "在报酬谈判中仍能看到商业检定选项；检定为不可能难度。",
            "en": "The Commerce check option must still be available during the reward negotiation; the check is Impossible difficulty."
          },
          {
            "zh": "若本对话中的扣分回答已把审判庭容忍计数压成负数，该检定选项会被无检定答复替代，并直接进入失败告别。",
            "en": "If penalised answers in this dialogue have lowered the Inquisition tolerance counter below zero, the check is replaced by a no-check answer leading directly to the failed farewell."
          }
        ],
        "effects": [
          {
            "zh": "商业检定成功：所有当前殖民地以及后续新建殖民地获得永久特性。",
            "en": "Commerce success: every current colony and every later colony receives this permanent trait.",
            "features": [{ "id": "inquisitors-goodwill" }]
          },
          {
            "zh": "商业检定失败或容忍计数不足：不获得该特性，对话进入普通告别。",
            "en": "On failure or insufficient tolerance, the trait is not granted and the talk proceeds to the ordinary farewell."
          }
        ],
        "links": ["end"],
        "options": []
      },
      {
        "id": "end",
        "row": 8,
        "col": 1,
        "kind": "end",
        "label": {
          "zh": "收束：卡尔卡扎结束密谈并离开",
          "en": "Converge: Calcazar ends the private talk and departs"
        },
        "requires": [],
        "effects": [
          { "zh": "图章颜色、宣誓赠刀、商业报酬属于不同最终答复；选定后进入告别段落，不会返回原选项列表。", "en": "The signet colour, oath dagger, and commerce reward are separate final answers; each leads into farewell lines without returning to the answer list." },
          { "zh": "想稳拿黑章：书页里的加减会在对话开头归零，只在这场对话里全部选「安全项」。", "en": "For the Black Signet: book-page deltas are wiped at the start; pick only safe answers in this dialogue." }
        ],
        "links": [],
        "options": []
      }
    ]
  }
];