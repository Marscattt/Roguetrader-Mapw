/* 加努斯 · 第二章主线「重塑世界之人」攻略树（新建页，不改旧树） */
window.KORONUS_STORY_TREES_JANUS = [
  {
    "meta": {
      "id": "janus-ch2-remake-world",
      "title": {
        "zh": "加努斯 · 重塑世界之人（攻略）"
      },
      "subtitle": {
        "zh": "第二章主线 · 入队路线、三阶段报告、密室终战"
      },
      "systemId": "telikos-epsilon-agriworld",
      "planetNodeId": "node-055bc9cdac5e",
      "nodeIds": [
        "node-055bc9cdac5e"
      ],
      "mapIds": [
        "landing-b4f37597ee82",
        "landing-e19cf1d6cd77"
      ],
      "questGuid": "b56ea6a89801321478eb75febe1e17b4",
      "note": {
        "zh": "页面自上而下分三段：一、伊莉耶特是否入队，决定怎么去叛军基地；未入队会在舰桥读三阶段报告，报告只改叙述、不改数值；二、灵族是否结盟，决定基地谈判、战后处置与密室终战是否有灵族帮手；三、总督结局由单人或带同伴晋见、盟约、叛军处置、逮捕、秘密、希望值共同决定。单独晋见下选择继续任用可让她存活并继续掌权；带同伴说同样的饶命话，会先被同伴打断并开战。死刑与侍女反水都会触发壁炉暗门与密室战斗。判定来自游戏蓝图与对话字段，旧树保持原样。"
      },
      "legend": {
        "start": {
          "zh": "起始"
        },
        "step": {
          "zh": "主线步骤"
        },
        "branch": {
          "zh": "剧情分支"
        },
        "outcome": {
          "zh": "结局"
        },
        "end": {
          "zh": "收束"
        }
      },
      "ui": {
        "requiresLabel": {
          "zh": "前提"
        },
        "modeZh": {
          "zh": "中文"
        },
        "modeEn": {
          "zh": "英文"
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
        "col": 1,
        "kind": "start",
        "label": {
          "zh": "降落加努斯，打退庄园袭击"
        },
        "requires": [],
        "effects": [
          {
            "zh": "落地即进入总督庄园接待会；这场战斗没有分支，打赢后进入总督府。"
          },
          {
            "zh": "战前存一档；队伍里有没有伊莉耶特，会影响后面的基地路线与可对话内容。"
          }
        ],
        "links": [
          "arrival"
        ],
        "options": []
      },
      {
        "id": "arrival",
        "row": 1,
        "col": 1,
        "kind": "step",
        "label": {
          "zh": "庄园清场后收集本地线索"
        },
        "requires": [
          {
            "zh": "袭击已被击退"
          }
        ],
        "effects": [
          {
            "zh": "审问被俘的叛军男孩，拿到音阵录音装置；没有这份线索，就不能走回舰扫描定位基地。"
          },
          {
            "zh": "找总督秘书，选「像这样的珍品，摆在我的桌子上应该会很合适」，拿到灵族头骨；头骨是后续策反与揭秘密的关键物品。"
          },
          {
            "zh": "庄园里和伊莉耶特聊变异、人体实验、变异尸体，或出示头骨，都会积累她的耐心计数。"
          }
        ],
        "links": [
          "first_meet"
        ],
        "options": []
      },
      {
        "id": "first_meet",
        "row": 2,
        "col": 1,
        "kind": "branch",
        "label": {
          "zh": "首次面见总督：当场逮捕，还是正常谈"
        },
        "requires": [
          {
            "zh": "已完成庄园战斗，进入总督书房"
          }
        ],
        "effects": [
          {
            "zh": "对话开始即完成造访总督；多数结束会谈选项都会给调查线索。"
          },
          {
            "zh": "只有「解除总督职务并逮捕」会额外开启总督被捕状态；逮捕不是最终处决，后面还有判决菜单。"
          }
        ],
        "links": [
          "arrest_state",
          "section1"
        ],
        "options": [
          {
            "id": "arrest",
            "label": {
              "zh": "解除总督职务并逮捕"
            },
            "kind": "talk",
            "requires": [],
            "leadsTo": "arrest_state",
            "tag": "开启被捕状态",
            "tagTone": "cond"
          },
          {
            "id": "normal",
            "label": {
              "zh": "不逮捕，正常结束会谈"
            },
            "kind": "talk",
            "requires": [],
            "leadsTo": "section1"
          }
        ]
      },
      {
        "id": "arrest_state",
        "row": 2,
        "col": 2,
        "kind": "step",
        "label": {
          "zh": "被捕状态：只在首次面见时设置"
        },
        "requires": [
          {
            "zh": "首次面见时选择逮捕"
          }
        ],
        "effects": [
          {
            "zh": "这个状态不是最终对质时才设置；后面回庄园时，选食物供给才会引出判决菜单。"
          },
          {
            "zh": "判决节点本身只检查「已被捕」；是否能走到该节点，还取决于盟约、叛军处置与对话分支。"
          }
        ],
        "links": [
          "section1"
        ],
        "options": []
      },
      {
        "id": "section1",
        "row": 3,
        "col": 1,
        "kind": "step",
        "label": {
          "zh": "第一段 · 伊莉耶特是否在队：决定怎么去叛军基地"
        },
        "requires": [],
        "effects": [
          {
            "zh": "这一段只看她是否随行、是否接受招募；它和第二段「是否与灵族结盟」是两条独立轴，不要混在一起。"
          }
        ],
        "links": [
          "join_split"
        ],
        "options": []
      },
      {
        "id": "join_split",
        "row": 4,
        "col": 1,
        "kind": "branch",
        "label": {
          "zh": "离镇去丛林时，伊莉耶特在不在队"
        },
        "requires": [
          {
            "zh": "庄园线索已收集"
          }
        ],
        "effects": [
          {
            "zh": "在队、可招募、已离队三种状态，对应三条不同的进基地路线。"
          }
        ],
        "links": [
          "joined_route",
          "offer_route",
          "scan_route"
        ],
        "options": [
          {
            "id": "in_party",
            "label": {
              "zh": "伊莉耶特已在队伍里"
            },
            "kind": "talk",
            "requires": [],
            "leadsTo": "joined_route"
          },
          {
            "id": "not_party",
            "label": {
              "zh": "不在队，但仍可招募"
            },
            "kind": "talk",
            "requires": [],
            "leadsTo": "offer_route"
          },
          {
            "id": "lost_party",
            "label": {
              "zh": "已离队，或不再出现"
            },
            "kind": "talk",
            "requires": [],
            "leadsTo": "scan_route",
            "tag": "无她路线",
            "tagTone": "block"
          }
        ]
      },
      {
        "id": "joined_route",
        "row": 5,
        "col": 0,
        "kind": "branch",
        "label": {
          "zh": "已在队：看耐心计数够不够触发指路"
        },
        "requires": [
          {
            "zh": "伊莉耶特在队伍里"
          }
        ],
        "effects": [
          {
            "zh": "离镇时若耐心计数达到两次以上且未谈过自白，她会主动提出指路；耐心不足则不触发自白，仍回舰扫描。"
          }
        ],
        "links": [
          "guide_accept",
          "scan_route"
        ],
        "options": [
          {
            "id": "patient",
            "label": {
              "zh": "耐心达到两次以上，她主动指路"
            },
            "kind": "talk",
            "requires": [],
            "leadsTo": "guide_accept",
            "tag": "直接进丛林",
            "tagTone": "good"
          },
          {
            "id": "low",
            "label": {
              "zh": "耐心不足，不触发指路"
            },
            "kind": "talk",
            "requires": [],
            "leadsTo": "scan_route"
          }
        ]
      },
      {
        "id": "offer_route",
        "row": 5,
        "col": 2,
        "kind": "branch",
        "label": {
          "zh": "不在队：离镇演出后她提出带你去找基地"
        },
        "requires": [
          {
            "zh": "伊莉耶特处于可招募状态"
          }
        ],
        "effects": [
          {
            "zh": "接受、相信她，或用「你指的是什么灾难」继续追问，都会留在同一段对话里；追问只会多一段解释，不会断同伴线。"
          },
          {
            "zh": "只有明确说不信、让守卫抓她，或直接攻击，才会让她翻脸并失败同伴差事。"
          }
        ],
        "links": [
          "guide_accept",
          "guide_refuse"
        ],
        "options": [
          {
            "id": "accept",
            "label": {
              "zh": "「现在说总比不说好，给我指路吧。」"
            },
            "kind": "talk",
            "requires": [],
            "leadsTo": "guide_accept",
            "tag": "入队并指路",
            "tagTone": "good"
          },
          {
            "id": "refuse",
            "label": {
              "zh": "明确不信、让守卫抓她或直接攻击"
            },
            "kind": "talk",
            "requires": [],
            "leadsTo": "guide_refuse",
            "tag": "同伴线断裂",
            "tagTone": "bad"
          }
        ]
      },
      {
        "id": "guide_accept",
        "row": 6,
        "col": 1,
        "kind": "step",
        "label": {
          "zh": "接受指路：直接进入丛林基地"
        },
        "requires": [],
        "effects": [
          {
            "zh": "定位目标直接完成，追踪领袖目标开启；不在队的人此时入队，队伍直接进丛林，跳过舰桥扫描。"
          }
        ],
        "links": [
          "jungle"
        ],
        "options": []
      },
      {
        "id": "guide_refuse",
        "row": 6,
        "col": 2,
        "kind": "outcome",
        "label": {
          "zh": "拒绝指路：同伴任务目标失败"
        },
        "requires": [],
        "effects": [
          {
            "zh": "主线不卡死，回舰扫描后再进丛林；基地开场她仍会以剧情形象出现，但不在队伍里。"
          }
        ],
        "links": [
          "scan_route"
        ],
        "options": []
      },
      {
        "id": "scan_route",
        "row": 7,
        "col": 0,
        "kind": "step",
        "label": {
          "zh": "未获得指路：回舰桥读三阶段报告"
        },
        "requires": [
          {
            "zh": "已有音阵录音线索"
          }
        ],
        "effects": [
          {
            "zh": "回舰后要主动点书页事件「农业世界扫描」，不是自动播放；目标六「找到叛军基地」已开始且未完成时才会出现。"
          },
          {
            "zh": "报告内容分三阶段：城市净化、丛林作战、摧毁训练基地；每阶段选一个策略，再作一次技能检定。"
          },
          {
            "zh": "所有检定成功或失败都落在同一结果页，只改报告文字；不改变殖民地数值、不改变后续任务，也不产生额外结局。"
          },
          {
            "zh": "关闭报告的硬效果：跳过两天、目标六完成，并给出目标七「前往叛军基地」。"
          }
        ],
        "links": [
          "scan_book"
        ],
        "options": []
      },
      {
        "id": "scan_book",
        "row": 8,
        "col": 0,
        "kind": "step",
        "label": {
          "zh": "三阶段报告：城市五策、丛林五策、基地七选"
        },
        "requires": [
          {
            "zh": "在舰桥主动交互农业世界扫描"
          }
        ],
        "effects": [
          {
            "zh": "一阶段城市净化：惩戒性突袭、宣传攻势、卡洛克斯线人网、海达利关系网、全行星祈祷；另有「简报汇总」和秘书图表解锁的「预防措施」。"
          },
          {
            "zh": "二阶段丛林作战：音阵游戏、行星驻军突袭、私人卫队、韦尔森游击战、阿洁塔民兵；另有「简报汇总」。"
          },
          {
            "zh": "三阶段摧毁训练基地：证据搜索、烧林、轨道轰炸、俄歇矩阵扫描、机械修会扫描、灵能占卜，外加「简报汇总」，共七项。"
          },
          {
            "zh": "报告里所有「成功/失败」只决定结果页的措辞与负面条目；不会真的把叛军打散、不会改殖民地满足度，也不会让总督提前死。"
          },
          {
            "zh": "若伊莉耶特的同伴差事还挂着，打开报告会把它直接置为失败；这是报告唯一的额外副作用。"
          },
          {
            "zh": "攻略建议：按角色扮演随便选；想省时间就点「简报汇总」连续跳过阶段页。不要指望检定改变战局。"
          }
        ],
        "links": [
          "jungle"
        ],
        "options": []
      },
      {
        "id": "jungle",
        "row": 8,
        "col": 1,
        "kind": "step",
        "label": {
          "zh": "抵达叛军丛林基地"
        },
        "requires": [],
        "effects": [
          {
            "zh": "先清路上的叛军与灵族伏兵；走到最终场景后，进入结盟与否的分支。"
          }
        ],
        "links": [
          "section2"
        ],
        "options": []
      },
      {
        "id": "section2",
        "row": 9,
        "col": 1,
        "kind": "step",
        "label": {
          "zh": "第二段 · 灵族是否结盟：基地谈判、策反与战后处置"
        },
        "requires": [],
        "effects": [
          {
            "zh": "无论第一段有没有带伊莉耶特，基地开场她都会站在穆兰旁；在队只影响可对话内容、队伍状态与策反选项。"
          },
          {
            "zh": "谈判对象是灵族领袖穆兰，不是人类叛军；人类叛军是被异形煽动、裹挟的附庸，先谈灵族，再决定人类叛军去留。"
          }
        ],
        "links": [
          "base_scene"
        ],
        "options": []
      },
      {
        "id": "base_scene",
        "row": 10,
        "col": 1,
        "kind": "branch",
        "label": {
          "zh": "最终场景：先决定谈还是打"
        },
        "requires": [
          {
            "zh": "已抵达叛军基地"
          }
        ],
        "effects": [
          {
            "zh": "穆兰与灵族随从在场；谈判可以走向结盟、开战、唤醒叛军或策反伊莉耶特。"
          }
        ],
        "links": [
          "negotiate_hub",
          "fight"
        ],
        "options": [
          {
            "id": "negotiate",
            "label": {
              "zh": "进入谈判"
            },
            "kind": "talk",
            "requires": [],
            "leadsTo": "negotiate_hub"
          },
          {
            "id": "fight",
            "label": {
              "zh": "直接开战"
            },
            "kind": "kill",
            "requires": [],
            "leadsTo": "fight"
          }
        ]
      },
      {
        "id": "negotiate_hub",
        "row": 11,
        "col": 1,
        "kind": "branch",
        "label": {
          "zh": "谈判桌：结盟、开战、策反、唤醒叛军"
        },
        "requires": [],
        "effects": [
          {
            "zh": "说服类检定失败会转开战；策反路径成立后，伊莉耶特后续转为你的一方。"
          }
        ],
        "links": [
          "ally_terms",
          "fight",
          "turn_yrliet"
        ],
        "options": [
          {
            "id": "ally",
            "label": {
              "zh": "接受灵族条件"
            },
            "kind": "talk",
            "requires": [],
            "leadsTo": "ally_terms",
            "tag": "结盟入口",
            "tagTone": "good"
          },
          {
            "id": "fight_choice",
            "label": {
              "zh": "拒绝灵族统治，开战"
            },
            "kind": "kill",
            "requires": [],
            "leadsTo": "fight"
          },
          {
            "id": "wake",
            "label": {
              "zh": "唤醒被蛊惑的人类叛军（胁迫减三十）"
            },
            "kind": "talk",
            "requires": [],
            "leadsTo": "fight"
          },
          {
            "id": "turn",
            "label": {
              "zh": "说服伊莉耶特反穆兰（需已掌握秘密）"
            },
            "kind": "talk",
            "requires": [],
            "leadsTo": "turn_yrliet"
          },
          {
            "id": "corrupt",
            "label": {
              "zh": "用腐化话术逼她杀穆兰（腐败加五，无需秘密）"
            },
            "kind": "talk",
            "requires": [],
            "leadsTo": "turn_yrliet"
          },
          {
            "id": "fail",
            "label": {
              "zh": "承诺互不伤害的说服失败"
            },
            "kind": "talk",
            "requires": [],
            "leadsTo": "fight"
          }
        ]
      },
      {
        "id": "ally_terms",
        "row": 12,
        "col": 0,
        "kind": "branch",
        "label": {
          "zh": "三种入口都算灵族盟约"
        },
        "requires": [],
        "effects": [
          {
            "zh": "三条路径最终都会记为灵族盟约；只有说服互不伤害失败，才会转开战。"
          }
        ],
        "links": [
          "ally_result",
          "fight"
        ],
        "options": [
          {
            "id": "handover",
            "label": {
              "zh": "交出加努斯，由人类代理人统治"
            },
            "kind": "talk",
            "requires": [],
            "leadsTo": "ally_result"
          },
          {
            "id": "formal",
            "label": {
              "zh": "人类与灵族正式同盟"
            },
            "kind": "talk",
            "requires": [],
            "leadsTo": "ally_result"
          },
          {
            "id": "neutral",
            "label": {
              "zh": "拒绝灵族统治，但承诺互不伤害（说服减三十，成功）"
            },
            "kind": "talk",
            "requires": [],
            "leadsTo": "ally_result"
          },
          {
            "id": "neutralfail",
            "label": {
              "zh": "说服互不伤害失败"
            },
            "kind": "talk",
            "requires": [],
            "leadsTo": "fight"
          }
        ]
      },
      {
        "id": "ally_result",
        "row": 13,
        "col": 0,
        "kind": "outcome",
        "label": {
          "zh": "灵族盟约成立"
        },
        "requires": [],
        "effects": [
          {
            "zh": "盟约状态成立；这条线回庄园后总督必须死；战后不与灵族为敌。"
          }
        ],
        "links": [
          "section3"
        ],
        "options": []
      },
      {
        "id": "turn_yrliet",
        "row": 12,
        "col": 2,
        "kind": "step",
        "label": {
          "zh": "伊莉耶特反水：她站到你这边"
        },
        "requires": [],
        "effects": [
          {
            "zh": "秘密说服与腐化话术两条路径，都让她后续同行；她转为你的一方，随后进入穆兰一方战斗。"
          }
        ],
        "links": [
          "fight"
        ],
        "options": []
      },
      {
        "id": "fight",
        "row": 13,
        "col": 2,
        "kind": "step",
        "label": {
          "zh": "开战：灵族一方灭亡"
        },
        "requires": [],
        "effects": [
          {
            "zh": "谈判破裂、直接动手、唤醒叛军、策反后动手，都收束到这场战斗；战后再决定幸存人类叛军的去留。"
          }
        ],
        "links": [
          "post_combat"
        ],
        "options": []
      },
      {
        "id": "post_combat",
        "row": 14,
        "col": 2,
        "kind": "branch",
        "label": {
          "zh": "战后幸存人类叛军怎么处理"
        },
        "requires": [
          {
            "zh": "战斗已结束"
          }
        ],
        "effects": [
          {
            "zh": "叛军只有两种硬状态：饶恕=人类叛军协议；全灭=叛军全灭。两者都不改灵族盟约，也不影响总督密室战斗。"
          },
          {
            "zh": "饶恕、免罪回家、处死或攻击，分别决定战后是否留下叛军协议；免罪是胁迫减五，失败按全灭。"
          },
          {
            "zh": "无伊莉耶特版也有赦免选项，检定同为胁迫减五；不要把它当成必须带她才能走的隐藏分支。"
          }
        ],
        "links": [
          "rebels_spared",
          "exile_check",
          "rebels_killed"
        ],
        "options": [
          {
            "id": "spare",
            "label": {
              "zh": "宣布异形已死，解放人民（希望加五）"
            },
            "kind": "talk",
            "requires": [],
            "leadsTo": "rebels_spared"
          },
          {
            "id": "exile",
            "label": {
              "zh": "免罪回家（胁迫减五）"
            },
            "kind": "talk",
            "requires": [],
            "leadsTo": "exile_check"
          },
          {
            "id": "kill",
            "label": {
              "zh": "处死或攻击幸存叛军"
            },
            "kind": "kill",
            "requires": [],
            "leadsTo": "rebels_killed"
          },
          {
            "id": "exilefail",
            "label": {
              "zh": "免罪检定失败"
            },
            "kind": "talk",
            "requires": [],
            "leadsTo": "rebels_killed"
          }
        ]
      },
      {
        "id": "exile_check",
        "row": 15,
        "col": 2,
        "kind": "branch",
        "label": {
          "zh": "免罪检定：成功才算饶恕"
        },
        "requires": [
          {
            "zh": "选择免罪回家"
          }
        ],
        "effects": [
          {
            "zh": "胁迫减五；成功饶恕，失败被迫开战，按叛军全灭记录。"
          }
        ],
        "links": [
          "rebels_spared",
          "rebels_killed"
        ],
        "options": [
          {
            "id": "exilesuccess",
            "label": {
              "zh": "检定成功"
            },
            "kind": "talk",
            "requires": [],
            "leadsTo": "rebels_spared"
          },
          {
            "id": "exilefailed",
            "label": {
              "zh": "检定失败"
            },
            "kind": "talk",
            "requires": [],
            "leadsTo": "rebels_killed"
          }
        ]
      },
      {
        "id": "rebels_spared",
        "row": 15,
        "col": 0,
        "kind": "outcome",
        "label": {
          "zh": "饶恕叛军：达成人类叛军协议"
        },
        "requires": [],
        "effects": [
          {
            "zh": "记住与叛军达成协议；回庄园结局时，和盟约状态一起读取。"
          }
        ],
        "links": [
          "section3"
        ],
        "options": []
      },
      {
        "id": "rebels_killed",
        "row": 15,
        "col": 3,
        "kind": "outcome",
        "label": {
          "zh": "叛军全灭：只记住异形已死"
        },
        "requires": [],
        "effects": [
          {
            "zh": "战后没有叛军协议；回庄园不能再拿饶恕分支。"
          }
        ],
        "links": [
          "section3"
        ],
        "options": []
      },
      {
        "id": "section3",
        "row": 16,
        "col": 1,
        "kind": "step",
        "label": {
          "zh": "第三段 · 总督结局：回庄园读状态再判决"
        },
        "requires": [],
        "effects": [
          {
            "zh": "回庄园前先读全部状态：灵族盟约、叛军协议或全灭、是否被捕、是否掌握秘密、希望值。"
          }
        ],
        "links": [
          "audience_mode"
        ],
        "options": []
      },
      {
        "id": "audience_mode",
        "row": 17,
        "col": 0,
        "kind": "branch",
        "label": {
          "zh": "进入总督府时，单独晋见还是走带队友过场"
        },
        "requires": [],
        "effects": [
          {
            "zh": "判定看门口选择，不看队伍里实际有没有人；单独晋见过场写入单人标记，带队友过场会清掉这个标记。"
          },
          {
            "zh": "同伴打断序列只在单人标记不存在时播放；同样的饶命话，单人能继续谈，带队友会先被同伴翻脸。"
          },
          {
            "zh": "已经与灵族结盟、或与叛军约定除掉总督后，下面的继续任用回答会被隐藏。"
          }
        ],
        "links": [
          "return_gov"
        ],
        "options": [
          {
            "id": "solo",
            "label": {
              "zh": "单独晋见"
            },
            "kind": "talk",
            "requires": [],
            "leadsTo": "return_gov",
            "tag": "单人标记",
            "tagTone": "cond"
          },
          {
            "id": "party",
            "label": {
              "zh": "带队友过场"
            },
            "kind": "talk",
            "requires": [],
            "leadsTo": "return_gov",
            "tag": "同伴打断",
            "tagTone": "block"
          }
        ]
      },
      {
        "id": "return_gov",
        "row": 17,
        "col": 1,
        "kind": "branch",
        "label": {
          "zh": "回庄园最终对质"
        },
        "requires": [
          {
            "zh": "基地谈判或战斗已结束"
          }
        ],
        "effects": [
          {
            "zh": "同一场对质会按秘密、盟约、叛军协议、逮捕状态和希望值，分成不同结局。"
          }
        ],
        "links": [
          "secret_hub",
          "gov_attacked",
          "gov_heretic_rule",
          "sentence_hub",
          "gov_defected"
        ],
        "options": [
          {
            "id": "secret",
            "label": {
              "zh": "指控她崇拜毁灭之力（需掌握秘密）"
            },
            "kind": "talk",
            "requires": [],
            "leadsTo": "secret_hub"
          },
          {
            "id": "kill",
            "label": {
              "zh": "以无能或威胁为由处死（无需秘密）"
            },
            "kind": "kill",
            "requires": [],
            "leadsTo": "gov_attacked"
          },
          {
            "id": "keep_solo",
            "label": {
              "zh": "单人晋见：“不必再说了，维丝坦萨。继续像以前一样，使用受制于你的力量，为冯·瓦兰修斯王朝带来利益吧。”"
            },
            "kind": "talk",
            "requires": [
              {
                "zh": "单独晋见；尚未与灵族或叛军结盟杀她"
              }
            ],
            "leadsTo": "gov_heretic_rule",
            "tag": "腐败 +5",
            "tagTone": "good"
          },
          {
            "id": "keep_tithe",
            "label": {
              "zh": "单人晋见：“我没什么要责备你的。只要什一税继续流入帝国国库与我自己的金库，我认为就没什么问题。”"
            },
            "kind": "talk",
            "requires": [
              {
                "zh": "单独晋见；尚未与灵族或叛军结盟杀她"
              }
            ],
            "leadsTo": "gov_heretic_rule",
            "tag": "腐败 +5",
            "tagTone": "good"
          },
          {
            "id": "keep_party",
            "label": {
              "zh": "带队友：说同样的饶命话，让她继续为王朝效力"
            },
            "kind": "talk",
            "requires": [
              {
                "zh": "带队友过场"
              }
            ],
            "leadsTo": "gov_attacked",
            "tag": "同伴打断开战",
            "tagTone": "bad"
          },
          {
            "id": "arrested",
            "label": {
              "zh": "逮捕线选食物供给，引出判决菜单"
            },
            "kind": "talk",
            "requires": [],
            "leadsTo": "sentence_hub"
          },
          {
            "id": "hope",
            "label": {
              "zh": "希望达到十五，追问意志来源"
            },
            "kind": "talk",
            "requires": [],
            "leadsTo": "gov_defected"
          }
        ]
      },
      {
        "id": "secret_hub",
        "row": 18,
        "col": 2,
        "kind": "branch",
        "label": {
          "zh": "秘密指控：她承认动用混沌工具"
        },
        "requires": [
          {
            "zh": "已掌握总督秘密"
          }
        ],
        "effects": [
          {
            "zh": "这里仍可处决、保她，或在希望足够时进入崩溃分支。"
          }
        ],
        "links": [
          "gov_attacked",
          "gov_heretic_rule",
          "gov_defected"
        ],
        "options": [
          {
            "id": "execute",
            "label": {
              "zh": "判处死刑或攻击"
            },
            "kind": "kill",
            "requires": [],
            "leadsTo": "gov_attacked"
          },
          {
            "id": "keep_secret",
            "label": {
              "zh": "“每个人都有自己的秘密，我猜。我们之间的一切可以继续维持原样。”"
            },
            "kind": "talk",
            "requires": [
              {
                "zh": "单独晋见；尚未与灵族或叛军结盟杀她"
              }
            ],
            "leadsTo": "gov_heretic_rule",
            "tag": "腐败 +5",
            "tagTone": "good"
          },
          {
            "id": "hope_secret",
            "label": {
              "zh": "希望达到十五，进入崩溃对话"
            },
            "kind": "talk",
            "requires": [],
            "leadsTo": "gov_defected"
          }
        ]
      },
      {
        "id": "sentence_hub",
        "row": 18,
        "col": 0,
        "kind": "branch",
        "label": {
          "zh": "逮捕判决菜单：酒、宽恕、税、鞭、死刑"
        },
        "requires": [
          {
            "zh": "首次会谈已逮捕；最终对质里选食物供给"
          }
        ],
        "effects": [
          {
            "zh": "入口：在最终对质里选食物供给。主线对质原文是「我想谈谈关于加努斯的食物供给问题。」；秘密分支原文是「算了，我想谈谈关于加努斯的食物供给问题。」。只有已被捕时才会转进本菜单。"
          },
          {
            "zh": "总督原话：「如您所愿，大人。尽管我不愿提及此事，但我目前处于被逮捕的状态，大人。在这种情况下，我恐怕很难履行我的职责。我建议，首先，也是最重要的一点，我希望您能下达最终判决，让我明白我在多大程度上冒犯了您，以及您要以何种方式惩罚我……」"
          },
          {
            "zh": "前四项分别接：开放私人酒柜 / 仁慈无尽 / 三倍什一税（殖民地满足度下降）/ 回岗位；四项都让她活着，之后接补给对话。第五项死刑立刻开战。"
          }
        ],
        "links": [
          "gov_arrested_spared",
          "gov_attacked"
        ],
        "options": [
          {
            "id": "wine",
            "label": {
              "zh": "“几箱加努斯最好的艾玛赛克酒应该就足够致歉了，总督女士。”"
            },
            "kind": "talk",
            "requires": [],
            "leadsTo": "gov_arrested_spared",
            "tag": "她活着，开放酒柜",
            "tagTone": "good"
          },
          {
            "id": "forgive",
            "label": {
              "zh": "“我宽恕你了，你可以继续履行你的职责了。”"
            },
            "kind": "talk",
            "requires": [],
            "leadsTo": "gov_arrested_spared",
            "tag": "她活着，继续履职",
            "tagTone": "good"
          },
          {
            "id": "tithe",
            "label": {
              "zh": "“上交三倍的什一税来弥补我失去的利润，这样应该就够了。”"
            },
            "kind": "talk",
            "requires": [],
            "leadsTo": "gov_arrested_spared",
            "tag": "她活着，满足度下降",
            "tagTone": "good"
          },
          {
            "id": "whip",
            "label": {
              "zh": "“挨上几十鞭子应该就够了。这件事情由你负责安排，等我收到视讯报告之后，你就可以回到你的岗位上了。”"
            },
            "kind": "talk",
            "requires": [],
            "leadsTo": "gov_arrested_spared",
            "tag": "她活着，回岗位",
            "tagTone": "good"
          },
          {
            "id": "death",
            "label": {
              "zh": "“死亡，我亲爱的。你真的以为还会有别的结果吗？”"
            },
            "kind": "kill",
            "requires": [],
            "leadsTo": "gov_attacked",
            "tag": "开战",
            "tagTone": "bad"
          }
        ]
      },
      {
        "id": "gov_heretic_rule",
        "row": 19,
        "col": 0,
        "kind": "outcome",
        "label": {
          "zh": "单人合作：总督存活，继续执掌加努斯"
        },
        "requires": [
          {
            "zh": "单独晋见；选择继续任用或维持现状；未与灵族或叛军结盟"
          }
        ],
        "effects": [
          {
            "zh": "未启动“总督被杀”；结局标记为维丝坦萨继续掌权。"
          },
          {
            "zh": "可选原话：“不必再说了，维丝坦萨。继续像以前一样，使用受制于你的力量，为冯·瓦兰修斯王朝带来利益吧。”"
          },
          {
            "zh": "可选原话：“我没什么要责备你的。只要什一税继续流入帝国国库与我自己的金库，我认为就没什么问题。”"
          },
          {
            "zh": "可选原话：“每个人都有自己的秘密，我猜。我们之间的一切可以继续维持原样。”"
          },
          {
            "zh": "可选原话：“话说回来……还是先让一切保持现状吧。”"
          },
          {
            "zh": "结局书页：维丝坦萨·维亚特持续着漫长而血腥的统治。欢愉王子赐予了她擢升的秘密，而加努斯本性也渐渐改变。无数农奴被送进了维丝坦萨的宫殿之中，那些人的血肉与灵魂成为了养料，用来进行各种各样的实验或毫无节制的狂欢。随着岁月的流逝，维丝坦萨的身体渐渐变得越来越长，不断蜿蜒的身体上覆满了鳞片。她盘踞在她的巢穴之中，尽情享受美味的腐化与堕落的智慧。"
          }
        ],
        "links": [
          "settle"
        ],
        "options": []
      },
      {
        "id": "gov_arrested_spared",
        "row": 19,
        "col": 1,
        "kind": "outcome",
        "label": {
          "zh": "逮捕后非死刑：她存活，同归掌权结局"
        },
        "requires": [
          {
            "zh": "首次会谈已逮捕；最终判决未选死刑"
          }
        ],
        "effects": [
          {
            "zh": "酒、宽恕、三倍什一税、鞭刑都不启动“总督被杀”；结局同样记为维丝坦萨继续掌权。"
          },
          {
            "zh": "源码没有另写一张“正常治理”结局页；她存活后落到同一张腐化结局页。"
          }
        ],
        "links": [
          "settle"
        ],
        "options": []
      },
      {
        "id": "gov_attacked",
        "row": 19,
        "col": 3,
        "kind": "branch",
        "label": {
          "zh": "死刑或攻击：她喊护卫，转身逃进壁炉"
        },
        "requires": [],
        "effects": [
          {
            "zh": "死刑、秘密指控后处决、直接攻击都进入这一步；她不是当场站着对砍，而是立刻启动「总督遇袭」演出。"
          },
          {
            "zh": "演出内容：镜头对准壁炉，总督跑进壁炉后的暗门，同时隐藏门口守卫；她先撤进密室，留下护卫拖住你。"
          },
          {
            "zh": "先清王座厅剩余守卫，再追到壁炉/密室入口；密室战斗是独立一波，不是同一场战斗的增援。"
          }
        ],
        "links": [
          "secret_fight"
        ],
        "options": []
      },
      {
        "id": "secret_fight",
        "row": 20,
        "col": 2,
        "kind": "outcome",
        "label": {
          "zh": "壁炉暗门后的密室战斗"
        },
        "requires": [
          {
            "zh": "已选择死刑/处决/攻击，或希望十五侍女反水"
          }
        ],
        "effects": [
          {
            "zh": "追到壁炉口，脚本区“总督最终战”触发：打开壁橱暗门，生成密室内的最终战小队，并把生成单位全部切成敌对。"
          },
          {
            "zh": "密室战斗要单独打完；打赢后目标九“杀死总督”完成，再进入任务结算与后续对话。"
          },
          {
            "zh": "灵族盟约成立时，最终战单位入场会追加“灵族帮手对总督卫队”的额外战斗演出；没有盟约就没有这段帮手。"
          },
          {
            "zh": "希望十五的侍女反水分支也会启动“总督遇袭”，所以同样走壁炉逃入与密室战斗；区别只是她先被侍女砍伤、记录背叛状态。"
          },
          {
            "zh": "总督死亡标记由殖民地项目“处决异端维丝坦萨·维亚特”在后续对话/项目完成时置位，不是密室最后一击瞬间置位；攻略上以目标九完成、回到结算对话为准。"
          }
        ],
        "links": [
          "settle"
        ],
        "options": []
      },
      {
        "id": "gov_defected",
        "row": 19,
        "col": 2,
        "kind": "step",
        "label": {
          "zh": "希望十五：侍女抽刀，她仍逃进密室"
        },
        "requires": [
          {
            "zh": "希望达到十五"
          }
        ],
        "effects": [
          {
            "zh": "站在她身后的侍女抽出弯刀反水；同时记录“叛变”与“遇袭”两个状态。这不是被同伴当场揭穿，也不是当场处决。"
          },
          {
            "zh": "她同样会启动壁炉逃入演出，最后仍要在密室里打完最终战。"
          }
        ],
        "links": [
          "secret_fight"
        ],
        "options": []
      },
      {
        "id": "settle",
        "row": 20,
        "col": 1,
        "kind": "branch",
        "label": {
          "zh": "任务结算：按状态读结局"
        },
        "requires": [],
        "effects": [
          {
            "zh": "盟约、总督生死、叛军饶恕或全灭、单人或逮捕状态，共同决定本章收束文本。"
          },
          {
            "zh": "死刑与侍女反水两条都要先打完密室最终战；没有密室战斗就说明走的不是处决/攻击路径。"
          }
        ],
        "links": [
          "ally_end",
          "elim_end",
          "rule_end",
          "death_end"
        ],
        "options": [
          {
            "id": "ally_end",
            "label": {
              "zh": "灵族盟约，且总督死亡"
            },
            "kind": "talk",
            "requires": [],
            "leadsTo": "ally_end"
          },
          {
            "id": "elim_end",
            "label": {
              "zh": "灵族灭亡，按叛军饶恕或全灭结算"
            },
            "kind": "talk",
            "requires": [],
            "leadsTo": "elim_end"
          },
          {
            "id": "rule_end",
            "label": {
              "zh": "总督未死，继续执掌加努斯"
            },
            "kind": "talk",
            "requires": [],
            "leadsTo": "rule_end"
          },
          {
            "id": "death_end",
            "label": {
              "zh": "总督死亡，且不是灵族盟约线"
            },
            "kind": "talk",
            "requires": [],
            "leadsTo": "death_end"
          }
        ]
      },
      {
        "id": "ally_end",
        "row": 21,
        "col": 0,
        "kind": "end",
        "label": {
          "zh": "结局一：灵族盟约"
        },
        "requires": [],
        "effects": [
          {
            "zh": "灵族盟约成立，总督已死；按盟约与殖民地状态收束本章。"
          }
        ],
        "links": [
          "end"
        ],
        "options": []
      },
      {
        "id": "elim_end",
        "row": 21,
        "col": 1,
        "kind": "end",
        "label": {
          "zh": "结局二：灵族灭亡"
        },
        "requires": [],
        "effects": [
          {
            "zh": "灵族灭亡；人类叛军饶恕或全灭分别记入战后文本。"
          }
        ],
        "links": [
          "end"
        ],
        "options": []
      },
      {
        "id": "rule_end",
        "row": 21,
        "col": 2,
        "kind": "end",
        "label": {
          "zh": "结局三：总督继续掌权"
        },
        "requires": [
          {
            "zh": "单人合作留下她，或逮捕后非死刑；未启动“总督被杀”"
          }
        ],
        "effects": [
          {
            "zh": "总督仍活着，按“维丝坦萨继续掌权”收束本章。"
          },
          {
            "zh": "结局书页：维丝坦萨·维亚特持续着漫长而血腥的统治。欢愉王子赐予了她擢升的秘密，而加努斯本性也渐渐改变。无数农奴被送进了维丝坦萨的宫殿之中，那些人的血肉与灵魂成为了养料，用来进行各种各样的实验或毫无节制的狂欢。随着岁月的流逝，维丝坦萨的身体渐渐变得越来越长，不断蜿蜒的身体上覆满了鳞片。她盘踞在她的巢穴之中，尽情享受美味的腐化与堕落的智慧。"
          }
        ],
        "links": [
          "end"
        ],
        "options": []
      },
      {
        "id": "death_end",
        "row": 21,
        "col": 3,
        "kind": "end",
        "label": {
          "zh": "结局四：总督死亡"
        },
        "requires": [],
        "effects": [
          {
            "zh": "总督死亡，且未与灵族结盟；按清算线收束。"
          }
        ],
        "links": [
          "end"
        ],
        "options": []
      },
      {
        "id": "end",
        "row": 22,
        "col": 1,
        "kind": "end",
        "label": {
          "zh": "回舰整备，第二章主线完成"
        },
        "requires": [],
        "effects": [
          {
            "zh": "殖民地项目、随从状态与结局标记保留到后续章节。"
          }
        ],
        "links": [],
        "options": []
      }
    ]
  }
];
