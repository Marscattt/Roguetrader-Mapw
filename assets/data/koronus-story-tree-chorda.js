/* 怒焰星系 · 落脚港「因森蒂娅·库尔达」第四章攻略分支树（任务「大审判」）。
   写法：攻略向——线性略写、分支差异与操作步骤详写；收益（利润因子、掉落、队友）必须写明。
   两条主线：答应她的提议（帮她抓托卡拉）／假装答应（与托卡拉合谋把她引进酒吧打掉）。 */
window.KORONUS_STORY_TREES_CHORDA = [{
  "meta": {
    "id": "footfall-chorda-ch4",
    "sequence": 3,
    "title": { "zh": "剧情 3 · 库尔达：第四章怎么处置她", "en": "Story 3 · Chorda, chapter 4" },
    "subtitle": { "zh": "怒焰星系 · 落脚港 · 大审判（第四章）" },
    "systemId": "furibundus",
    "mapIds": ["footfall-atrium"],
    "questId": "GreatJudgement",
    "generatedFrom": "D:\\rt-bp\\blueprints_RT.json",
    "sources": {
      "quests": ["GreatJudgement"],
      "dialogues": ["Chorda_Footfall_c4_dialog", "JudgementOfFootfall"],
      "etudes": [
        "ChordaDead", "ChordaKilled", "ChordaSuicide", "ChordaExile", "ChordaRedeemed",
        "ChordaFallen", "ChordaHanged", "ChordaInParty", "Chorda_Is_Ally",
        "CanteenaChordaEvent", "CanteenaChordaEncounter", "FightAgainstChorda", "LordOfFootfall"
      ]
    },
    "note": {
      "zh": "一句话攻略：第一层只分两种——真答应她，或假装答应。真答应＝去酒吧替她杀托卡拉，回中庭由你宣判她（有罪她自尽／判流放／判无罪她继续统治并可招募为队友）；假装答应＝和托卡拉合谋，把库尔达引进酒吧打掉，战后托卡拉善后里杀他，拿 10 利润因子和落脚港殖民地。中庭的希罗尼穆斯主教是第三条支线：反她时可说服他倒戈当盟友，帮她时他会在联合审判里被处决，另有一条把他推给纳垢的隐藏路。",
      "en": "Chorda, chapter 4: side with her, or fake it and ambush her."
    },
    "legend": {
      "start": { "zh": "起点" },
      "step": { "zh": "流程" },
      "branch": { "zh": "分岔" },
      "outcome": { "zh": "结局" },
      "end": { "zh": "收尾" }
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
      "id": "start", "row": 0, "col": 3, "kind": "start",
      "label": { "zh": "起点：第四章进中庭，库尔达封锁了小行星" },
      "requires": [
        { "zh": "第四章主线推进到落脚港" }
      ],
      "effects": [
        { "zh": "她坐在宝座上审判民众，执法者封了港，不答应她的提议就无法自由行动" },
        { "zh": "任务「大审判」目标：考虑因森蒂娅的提议" },
        { "zh": "进对话先做「仔细观察」检定（察觉，难度减五）：过了才知道她在吸食脑浆，后面多一条质问" }
      ],
      "links": ["gate"],
      "options": [
        { "label": { "zh": "「你现在是落脚港负责人了吗？」" }, "kind": "talk" },
        { "label": { "zh": "「温特斯凯尔在哪？」" }, "kind": "talk" },
        { "label": { "zh": "「我也希望接受你的审判。」" }, "kind": "talk" },
        { "label": { "zh": "「我愿意帮你解决弗拉迪姆。」" }, "kind": "talk" },
        { "label": { "zh": "〔说谎〕先敷衍她" }, "kind": "talk" },
        { "label": { "zh": "「别再胡闹，离开落脚港。」（拔武器）" }, "kind": "kill" }
      ]
    },
    {
      "id": "gate", "row": 1, "col": 3, "kind": "branch",
      "label": { "zh": "第一层：真答应她，还是假装答应" },
      "requires": [],
      "effects": [
        { "zh": "真答应 → 接下抓捕托卡拉的任务，走「逮捕弗拉迪姆」" },
        { "zh": "假装答应 → 借她的情报去找托卡拉，转头和他合谋" },
        { "zh": "想省流程：当场拔武器，直接进「击败因森蒂娅·库尔达」" },
        { "zh": "另有第三条支线：中庭布道所的希罗尼穆斯主教，可按需拉拢或清理" }
      ],
      "links": ["helpAccept", "fakeAccept", "hierEntry"],
      "options": [
        { "label": { "zh": "「我接受你的提议。」" }, "kind": "talk", "leadsTo": "helpAccept" },
        { "label": { "zh": "〔假意应承〕先拿到托卡拉的位置" }, "kind": "talk", "leadsTo": "fakeAccept" },
        { "label": { "zh": "〔当场翻脸〕拔武器" }, "kind": "kill", "leadsTo": "bossFight" }
      ]
    },
    {
      "id": "helpAccept", "row": 2, "col": 1, "kind": "step",
      "label": { "zh": "帮她：接下「逮捕弗拉迪姆」" },
      "requires": [
        { "zh": "答应她的提议" }
      ],
      "effects": [
        { "zh": "她给情报：托卡拉正在艾玛赛克烈酒修会（酒吧）开秘密会议" },
        { "zh": "执法者解封，你可以进酒吧区域" },
        { "zh": "注意：这条线不要对人群喊「跟我走、我才是你们的君主」——那会当场挖走她的被告，直接翻脸" }
      ],
      "links": ["helpRaid"],
      "options": []
    },
    {
      "id": "helpRaid", "row": 3, "col": 1, "kind": "branch",
      "label": { "zh": "酒吧：把托卡拉就地打掉" },
      "requires": [
        { "zh": "拿到托卡拉的位置" }
      ],
      "effects": [
        { "zh": "进酒吧就是一场遭遇战，托卡拉一伙顽抗到底，没有劝降选项" },
        { "zh": "目标切换为「消灭叛乱分子」" },
        { "zh": "收益（托卡拉掉落）：刺客手枪、无畏弯刀、轻型鳞状坚甲、风行者之靴、诡影护符、阴郁耻辱、兴奋剂医疗包" },
        { "zh": "托卡拉二百一十五血，带护卫；开局先清杂兵再围他" }
      ],
      "links": ["helpBack"],
      "options": []
    },
    {
      "id": "helpBack", "row": 4, "col": 1, "kind": "step",
      "label": { "zh": "回中庭复命" },
      "requires": [
        { "zh": "托卡拉已死" }
      ],
      "effects": [
        { "zh": "她在大庭广众下开审判庭，把审判席让给你（或你直接接管）" },
        { "zh": "这场联合审判会顺手处决希罗尼穆斯主教（详见主教支线）" },
        { "zh": "这一步没有战斗，纯选项" }
      ],
      "links": ["helpTrial", "hierKill"],
      "options": []
    },
    {
      "id": "helpTrial", "row": 5, "col": 1, "kind": "branch",
      "label": { "zh": "由你宣判她：三条路，三种结局" },
      "requires": [
        { "zh": "托卡拉已死，回到中庭" }
      ],
      "effects": [
        { "zh": "判有罪 → 她当场自尽，按「处决」结算" },
        { "zh": "判流放 → 她认罪，离开落脚港" },
        { "zh": "判无罪／赞同她 → 她的信念被强化，继续统治落脚港" }
      ],
      "links": ["endGuilty", "endExile", "endAbsolve"],
      "options": [
        { "label": { "zh": "「本法庭宣判：因森蒂娅·库尔达，有罪。」" }, "kind": "judge", "leadsTo": "endGuilty" },
        { "label": { "zh": "「判你流放，在忏悔中赎罪。」" }, "kind": "judge", "leadsTo": "endExile" },
        { "label": { "zh": "「你的手段是正义的，继续守住落脚港。」" }, "kind": "judge", "leadsTo": "endAbsolve" }
      ]
    },
    {
      "id": "endGuilty", "row": 6, "col": 0, "kind": "outcome",
      "label": { "zh": "结局一：宣判有罪，她举枪自尽" },
      "requires": [
        { "zh": "在审判席上判她有罪" }
      ],
      "effects": [
        { "zh": "她掏出一把装饰手枪顶住太阳穴，念完祷词后自尽" },
        { "zh": "百科「选择结果」：因森蒂娅·库尔达遭到了处决" },
        { "zh": "收益：无额外利润因子；她的佩枪与随身物可拾取" },
        { "zh": "之后落脚港归你，进第五章按「库尔达已死」处理" }
      ],
      "links": ["tail"],
      "options": []
    },
    {
      "id": "endExile", "row": 6, "col": 1, "kind": "outcome",
      "label": { "zh": "结局二：判流放，她认罪离开" },
      "requires": [
        { "zh": "在审判席上判她流放" }
      ],
      "effects": [
        { "zh": "她说「我罪有应得」，接受流放，就此告别" },
        { "zh": "百科「选择结果」：她进行了忏悔，离开落脚港，踏上了你指定的流放之路" },
        { "zh": "收益：无额外利润因子，但这算她「倒台且活着」——后续不会以敌人身份回来" }
      ],
      "links": ["tail"],
      "options": []
    },
    {
      "id": "endAbsolve", "row": 6, "col": 2, "kind": "outcome",
      "label": { "zh": "结局三：宣判无罪，她继续统治" },
      "requires": [
        { "zh": "在审判席上赞同她" }
      ],
      "effects": [
        { "zh": "百科「选择结果」：你强化了她的信念，她坚信自己的手段是正义之举，对神皇忠贞不二" },
        { "zh": "她不倒台，仍是落脚港的统治者" },
        { "zh": "这是唯一能把她招进队伍的结局" }
      ],
      "links": ["recruit"],
      "options": []
    },
    {
      "id": "recruit", "row": 7, "col": 2, "kind": "branch",
      "label": { "zh": "她请求随你远征" },
      "requires": [
        { "zh": "她仍在位（没被判有罪、没被流放）" }
      ],
      "effects": [
        { "zh": "她说：只有懦夫才打算逃命，我想加入你的远征，去已知宇宙的边界之外" },
        { "zh": "答应对她本人没有检定" }
      ],
      "links": ["recYes", "recNo"],
      "options": [
        { "label": { "zh": "「我很荣幸。」" }, "kind": "talk", "leadsTo": "recYes" },
        { "label": { "zh": "「库尔达家族的行商浪人不该向另一个王朝效忠。」" }, "kind": "talk", "leadsTo": "recNo" }
      ]
    },
    {
      "id": "recYes", "row": 8, "col": 1, "kind": "outcome",
      "label": { "zh": "收益：库尔达成为队友" },
      "requires": [
        { "zh": "接受她加入远征" }
      ],
      "effects": [
        { "zh": "她入队，随行到第五章" },
        { "zh": "第五章有她的专属告别对话（只有入队才触发）" },
        { "zh": "代价：落脚港交给她的人继续管，殖民地收益按她的方式结算" }
      ],
      "links": ["tail"],
      "options": []
    },
    {
      "id": "recNo", "row": 8, "col": 3, "kind": "end",
      "label": { "zh": "拒绝：她留在落脚港" },
      "requires": [
        { "zh": "拒绝她加入远征" }
      ],
      "effects": [
        { "zh": "她留在宝座上，不入队，第五章无告别对话" },
        { "zh": "无额外收益" }
      ],
      "links": ["tail"],
      "options": []
    },
    {
      "id": "fakeAccept", "row": 2, "col": 5, "kind": "step",
      "label": { "zh": "假装答应：去酒吧见托卡拉" },
      "requires": [
        { "zh": "假意应承她" }
      ],
      "effects": [
        { "zh": "用她给的情报进酒吧，目标变成「与弗拉迪姆会面」" },
        { "zh": "托卡拉会直接摊牌：他要设伏，把库尔达从宝座上引出来" }
      ],
      "links": ["meetVlad"],
      "options": []
    },
    {
      "id": "meetVlad", "row": 3, "col": 5, "kind": "branch",
      "label": { "zh": "托卡拉的埋伏：三步准备" },
      "requires": [
        { "zh": "在酒吧见到托卡拉" }
      ],
      "effects": [
        { "zh": "①先在酒吧里布好阵、补满状态" },
        { "zh": "②告诉托卡拉「准备就绪」" },
        { "zh": "③由他的特工给库尔达送假情报，把她引到酒吧" },
        { "zh": "目标：将因森蒂娅引诱到艾玛赛克烈酒修会" }
      ],
      "links": ["bossFight"],
      "options": []
    },
    {
      "id": "bossFight", "row": 5, "col": 5, "kind": "branch",
      "label": { "zh": "酒吧开战：打掉库尔达" },
      "requires": [
        { "zh": "库尔达已被引进酒吧（或中庭当场翻脸）" }
      ],
      "effects": [
        { "zh": "库尔达二百四十血，带执法者卫队；场上还有托卡拉的人" },
        { "zh": "目标：击败因森蒂娅·库尔达" },
        { "zh": "不要站她正面——她会先手冲锋并处决残血" },
        { "zh": "收益：她掉「自主攻击能量剑」" }
      ],
      "links": ["aftermath"],
      "options": []
    },
    {
      "id": "aftermath", "row": 6, "col": 5, "kind": "branch",
      "label": { "zh": "托卡拉善后：五个选项，只有一个给利润因子" },
      "requires": [
        { "zh": "库尔达已死" }
      ],
      "effects": [
        { "zh": "托卡拉接管落脚港，承诺释放囚犯、归还扣押货物、换掉库尔达的人" },
        { "zh": "前四个选项只是立场表态，无收益" },
        { "zh": "第五个是唯一带收益的" }
      ],
      "links": ["killVlad", "spareVlad"],
      "options": [
        { "label": { "zh": "「接下来怎么办？」" }, "kind": "talk", "leadsTo": "spareVlad" },
        { "label": { "zh": "「清除库尔达所有渣滓。」" }, "kind": "talk", "leadsTo": "spareVlad" },
        { "label": { "zh": "「不要报复执法者，放他们走。」" }, "kind": "talk", "leadsTo": "spareVlad" },
        { "label": { "zh": "「落脚港的管理方式必须改。」" }, "kind": "talk", "leadsTo": "spareVlad" },
        { "label": { "zh": "「不用谢我，我只要把属于我的东西拿走。」" }, "kind": "kill", "leadsTo": "killVlad" }
      ]
    },
    {
      "id": "killVlad", "row": 7, "col": 7, "kind": "outcome",
      "label": { "zh": "收益：杀托卡拉，10 利润因子＋落脚港殖民地" },
      "requires": [
        { "zh": "选「我只要把属于我的东西拿走」" }
      ],
      "effects": [
        { "zh": "过场后他死，你接管落脚港" },
        { "zh": "利润因子 ＋10（本段最大的一笔）" },
        { "zh": "额外收益：解锁落脚港殖民地特性，小行星正式归你" },
        { "zh": "掉落：刺客手枪、无畏弯刀、轻型鳞状坚甲、风行者之靴、诡影护符、阴郁耻辱、兴奋剂医疗包" },
        { "zh": "后悔药没有：这一步不可逆" }
      ],
      "links": ["body"],
      "options": []
    },
    {
      "id": "spareVlad", "row": 7, "col": 5, "kind": "outcome",
      "label": { "zh": "不杀托卡拉：只换立场，无收益" },
      "requires": [
        { "zh": "选前四个选项之一" }
      ],
      "effects": [
        { "zh": "他活下来继续当总督，落脚港不进你的殖民地" },
        { "zh": "收益：无利润因子，无殖民地特性" },
        { "zh": "两类收益对比：杀他 10 利润因子＋殖民地，留他只有口头承诺" }
      ],
      "links": ["body"],
      "options": []
    },
    {
      "id": "body", "row": 8, "col": 5, "kind": "branch",
      "label": { "zh": "遗体的处置（托卡拉发问）" },
      "requires": [
        { "zh": "库尔达已死，托卡拉在处置阶段" }
      ],
      "effects": [
        { "zh": "三个选项，都不给收益，只决定她的下场怎么写" }
      ],
      "links": ["bodyCrowd", "bodyAny", "bodyFamily"],
      "options": [
        { "label": { "zh": "「让那些暴徒自由发挥吧。」" }, "kind": "talk", "leadsTo": "bodyCrowd" },
        { "label": { "zh": "「我不在乎，你愿意怎么处理都行。」" }, "kind": "talk", "leadsTo": "bodyAny" },
        { "label": { "zh": "「遗体必须送回库尔达家族领地，不得有一丝毁伤。」" }, "kind": "talk", "leadsTo": "bodyFamily" }
      ]
    },
    {
      "id": "bodyCrowd", "row": 9, "col": 4, "kind": "outcome",
      "label": { "zh": "交给暴徒：尸身被吊起来" },
      "requires": [
        { "zh": "选「让暴徒自由发挥」" }
      ],
      "effects": [
        { "zh": "民众把她的尸体挂起来示众，落脚港人尽皆知" },
        { "zh": "无收益；只是把「她死了」钉死成公开事实" }
      ],
      "links": ["tail"],
      "options": []
    },
    {
      "id": "bodyAny", "row": 9, "col": 5, "kind": "outcome",
      "label": { "zh": "随便处理：托卡拉自行安排" },
      "requires": [
        { "zh": "选「我不在乎」" }
      ],
      "effects": [
        { "zh": "他按自己的方式处理，后续提一句就过" },
        { "zh": "无收益" }
      ],
      "links": ["tail"],
      "options": []
    },
    {
      "id": "bodyFamily", "row": 9, "col": 6, "kind": "outcome",
      "label": { "zh": "送回库尔达家族领地" },
      "requires": [
        { "zh": "选「不得毁伤」" }
      ],
      "effects": [
        { "zh": "遗体完整送回家族，库尔达家族承你的情" },
        { "zh": "无直接收益；与她的家族关系留到后续章节" }
      ],
      "links": ["tail"],
      "options": []
    },
    {
      "id": "hierEntry", "row": 2, "col": 9, "kind": "step",
      "label": { "zh": "主教支线：布道所的希罗尼穆斯" },
      "requires": [
        { "zh": "第四章进中庭" }
      ],
      "effects": [
        { "zh": "他在圣德鲁苏斯布道所讲道，朝圣者围着他，公开说大清洗是死者自作自受" },
        { "zh": "他能影响库尔达：你去劝他倒戈，他会当面拒绝，但辩论能把他撬动" },
        { "zh": "三种用法：说服他当盟友／把他推给纳垢／直接清掉" }
      ],
      "links": ["hierTry", "hierShop", "hierKill"],
      "options": [
        { "label": { "zh": "「我想看看德鲁苏斯教派的圣物。」" }, "kind": "trade", "leadsTo": "hierShop" },
        { "label": { "zh": "「牧师，我想制止森蒂娅，帮帮我吧。」" }, "kind": "talk", "leadsTo": "hierTry" },
        { "label": { "zh": "「你支持因森蒂娅的恐怖统治吗？」" }, "kind": "talk" },
        { "label": { "zh": "〔拔武器〕" }, "kind": "kill", "leadsTo": "hierKill" }
      ]
    },
    {
      "id": "hierTry", "row": 3, "col": 9, "kind": "branch",
      "label": { "zh": "请他倒戈：先被当面回绝" },
      "requires": [
        { "zh": "目标「将森蒂娅引诱到酒吧」已开始（已决定反她）" }
      ],
      "effects": [
        { "zh": "他先反问：你这是在公然反对帝皇正义的执法者吗，我是她的信仰导师，凭什么帮你背叛她" },
        { "zh": "回绝之后弹六句辩论，任一句说中就动摇他" },
        { "zh": "没有真相铺垫也能说服，只是少一条最狠的台词" }
      ],
      "links": ["hierProof", "hierNurgle"],
      "options": [
        { "label": { "zh": "「她的世界没有救赎、没有仁慈，也没有忏悔。」" }, "kind": "talk" },
        { "label": { "zh": "「你的信仰只是幌子，源于你对死亡的恐惧。」" }, "kind": "talk", "leadsTo": "hierNurgle" },
        { "label": { "zh": "「你自己说过没人纯洁，她的正义也会烧到你们。」" }, "kind": "talk" }
      ]
    },
    {
      "id": "hierShop", "row": 3, "col": 10, "kind": "step",
      "label": { "zh": "看圣物：教派渠道，可选" },
      "requires": [],
      "effects": [
        { "zh": "选「我想看看德鲁苏斯教派的圣物」，走教派渠道看货" },
        { "zh": "无主线收益，纯装备与收藏" },
        { "zh": "就算他死了，布道所照常营业，这个选项还在" }
      ],
      "links": ["tail"],
      "options": []
    },
    {
      "id": "hierProof", "row": 4, "col": 8, "kind": "step",
      "label": { "zh": "两条真相：把柄在他自己身上" },
      "requires": [
        { "zh": "已在别处查到大量冷冻舱" }
      ],
      "effects": [
        { "zh": "部分真相：你说找到很多冷冻舱、里面的人被他的同伴杀害 → 他承认阿斯拜丝·巴斯塔·库尔达把全部继承人关进冷冻舱，森蒂娅也在其中" },
        { "zh": "全部真相：再补一环，才解锁最狠那句「是你教出了森蒂娅这头怪物」" },
        { "zh": "用这句打，他才会承认自己养出的是怪物而不是信仰捍卫者" }
      ],
      "links": ["hierWin", "hierFail"],
      "options": []
    },
    {
      "id": "hierWin", "row": 5, "col": 8, "kind": "outcome",
      "label": { "zh": "成功：主教成为盟友" },
      "requires": [
        { "zh": "辩论说中，且他承认自己教出了怪物" }
      ],
      "effects": [
        { "zh": "百科：你说服了他加入你的阵营，反对库尔达在落脚港的统治" },
        { "zh": "他带信徒参战，酒吧埋伏战多一支援军" },
        { "zh": "审判现场他会替你压库尔达的火气" },
        { "zh": "收益：这一战少打一队敌人，多一队自己人" }
      ],
      "links": ["bossFight"],
      "options": []
    },
    {
      "id": "hierFail", "row": 5, "col": 10, "kind": "outcome",
      "label": { "zh": "失败：他不反对她，也不帮你" },
      "requires": [
        { "zh": "辩论没打中，或选了「算了，顺其自然」" }
      ],
      "effects": [
        { "zh": "百科：你没能说服他，他不打算反对库尔达的统治" },
        { "zh": "他留在布道所，之后要么你动手，要么她在联合审判里处决他" },
        { "zh": "收益：无" }
      ],
      "links": ["hierKill"],
      "options": []
    },
    {
      "id": "hierNurgle", "row": 5, "col": 11, "kind": "branch",
      "label": { "zh": "隐藏：把他推给纳垢" },
      "requires": [
        { "zh": "在辩论里戳穿他怕死" }
      ],
      "effects": [
        { "zh": "先逼他直视你：说他愿意此时此刻迎接死亡、心中没有恐惧" },
        { "zh": "他崩了，承认森蒂娅让他恐惧，死亡也一样" },
        { "zh": "三选：向别的力量祈祷／受苦之后得启示／在空中画三个连在一起的圆圈" }
      ],
      "links": ["hierNurgleEnd"],
      "options": [
        { "label": { "zh": "「向他们祈祷吧，恳求他们吧。」" }, "kind": "talk", "leadsTo": "hierNurgleEnd" },
        { "label": { "zh": "「受苦吧，之后你就会得到启示。」" }, "kind": "talk", "leadsTo": "hierNurgleEnd" },
        { "label": { "zh": "〔画出三个连在一起的圆圈〕" }, "kind": "talk", "leadsTo": "hierNurgleEnd" }
      ]
    },
    {
      "id": "hierNurgleEnd", "row": 6, "col": 11, "kind": "outcome",
      "label": { "zh": "他堕入纳垢：布道所变腐化场" },
      "requires": [
        { "zh": "选了三句中的任意一句" }
      ],
      "effects": [
        { "zh": "库尔达死后世界进入混沌版本：他满嘴苍蝇、继续布道，把腐化散给信徒" },
        { "zh": "此时可再动手，台词是「由于你犯下的罪行，我再次判处你死刑」" },
        { "zh": "第五章墓穴另有他的腐化形态" },
        { "zh": "收益：无装备收益，只有后续一段腐化布道与再战机会；代价是把帝国主教送进混沌" }
      ],
      "links": ["tail"],
      "options": []
    },
    {
      "id": "hierKill", "row": 6, "col": 9, "kind": "outcome",
      "label": { "zh": "清掉主教：三个时机" },
      "requires": [
        { "zh": "决定不留他" }
      ],
      "effects": [
        { "zh": "帮她线：你与库尔达联合审判时，他被当场处决" },
        { "zh": "反她线：酒吧乱战里可以顺手杀他" },
        { "zh": "单独动手：任务「击败希罗尼穆斯」要求连他所有狂热信徒一起清掉" },
        { "zh": "收益：无固定掉落；他死后布道所照常营业，还能买东西、问他怎么死的" }
      ],
      "links": ["tail"],
      "options": []
    },
    {
      "id": "tail", "row": 10, "col": 3, "kind": "end",
      "label": { "zh": "总结：两条线怎么选" },
      "requires": [],
      "effects": [
        { "zh": "要利润因子和殖民地 → 假装答应，引她进酒吧打掉，战后杀托卡拉：10 利润因子＋落脚港" },
        { "zh": "要她这个人当队友 → 真答应，替她杀托卡拉，回中庭判她无罪，再接受她随你远征" },
        { "zh": "要她彻底出局又不背杀她的名声 → 真答应，回中庭判她流放" },
        { "zh": "两条主线互斥：帮她线里托卡拉必死，反她线里库尔达必死" },
        { "zh": "主教单独一条：反她前先说服他倒戈，酒吧战多一支援军；帮他则他在联合审判里被处决；把他推给纳垢是隐藏路，后面能再杀他一次" },
        { "zh": "她死后第五章会按「库尔达已死」结算；她入队则第五章多一段告别对话" }
      ],
      "links": [],
      "options": []
    }
  ]
}];
