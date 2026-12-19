/* 达戈努斯展区 · 塞贝里安时空循环 —— 攻略向剧情树（位置与来源细化版）
   数据来源：RidoffFromSword_quest / LariaSide_quest / JuvennaSide_quest /
   DL_LariaMain_dialogue / DL_JarubMain_dialogue / DL_Exalt117Main_dialogue 与任务目标文本。
   本页以此 js 为准；tools/build_museion_loop_tree.py 已停用，避免旧版覆盖。 */
window.KORONUS_STORY_TREES = (window.KORONUS_STORY_TREES || []).concat([
  {
    meta: {
      id: "museion-dargonus-loop",
      title: { zh: "达戈努斯展区 · 塞贝里安时空循环" },
      subtitle: { zh: "第四章 · 陈列馆复刻宫殿 · 生死之间（两派硬互斥，计数攒够再摊牌）" },
      systemId: "dlc3-sys17",
      order: 18,
      mapIds: ["remaining-5804112110ea"],
      note: {
        zh: "每轮修正关键进程，时钟 +1；走拘捕捷径 +2。塞贝里安战死即本轮归零。位置要点：三件证物都在前哨—露台一带；主控代码只能找菈丽雅要；剑存在前哨、由守卫看守，经雅鲁布偷出，到医院旁接货。"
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
        id: 'start', row: 0, col: 0, kind: 'start',
        label: { zh: '进入复刻宫殿：在你先祖被处决的那一刻，被抛回起点' },
        requires: [{ zh: '已循着遗迹足迹进入无限者特拉金的收藏展厅；《生死之间》开启' }],
        effects: [
          { zh: '主线：查明事态原委 → 逃离时间异常' },
          { zh: '开局先摸三件事：谁出卖了援军、谁在破坏防务、怎样让议会转向' },
        ],
        jumpUrl: { href: '#location=map:remaining-5804112110ea', label: { zh: '打开地图：达戈努斯展区' } },
        links: ['rule'],
      },
      {
        id: 'rule', row: 1, col: 0, kind: 'step',
        label: { zh: '循环规则：修正关键进程时钟 +1，塞贝里安战死即归零' },
        effects: [
          { zh: '对循环关键进程做修正 → 时钟 +1；走拘捕捷径直接 +2' },
          { zh: '阶段按 0–4 / 5–12 / ≥13 收紧，越拖可选空间越小' },
          { zh: '只有你保留记忆、线索与已到手的情报，随从每轮重置' },
        ],
        links: ['gate'],
      },
      {
        id: 'gate', row: 2, col: 0, kind: 'branch',
        label: { zh: '城门首遇：塞贝里安、菈丽雅、尤文娜同场' },
        effects: [
          { zh: '可当众点破循环（需已掌握真相），也可装傻当闹剧；只改台词与印象，不改议会分支结构' },
          { zh: '先认人：总领菈丽雅（守城派）、继承人尤文娜（谈判派）' },
        ],
        links: ['outpost'],
      },
      {
        id: 'outpost', row: 3, col: 1, kind: 'branch',
        label: { zh: '前哨查案：三处证物，全在前哨—露台一带' },
        requires: [{ zh: '菈丽雅委托搜查前哨，或已知援军失踪' }],
        effects: [
          { zh: '血迹：从前哨一路延伸到露台，尸体被拖到边缘抛下' },
          { zh: '戒指：一枚刻着贾帕克家徽的戒指' },
          { zh: '音阵传输器：暗藏的一台，做工说明主人家世显赫' },
          { zh: '交给菈丽雅任意一件即可推进；三件齐 = 线索满 3。也可拿“贾帕克子嗣已死”的结论直接推进' },
        ],
        links: ['a1', 'b1'],
      },
      {
        id: 'a1', row: 4, col: 0, kind: 'branch',
        label: { zh: '菈丽雅线①：出示证物，换她的信任、图章戒指与暗语' },
        requires: [{ zh: '至少一件前哨证物' }],
        effects: [
          { zh: '对话选项四条，任一条都通：出示家徽戒指／说血迹通向露台／说前哨藏着音阵传输器／直说贾帕克子嗣已死' },
          { zh: '她说出内情：伊西蒙德·苏尔贝克动手，卡米拉参与，幕后是尤文娜' },
          { zh: '她摘下刻着冯·瓦兰修斯家徽的图章戒指给你，可用她的名义行事' },
          { zh: '她给出暗语“蜡烛仍有余温”：下一轮开局说这句，她会听完你所有话，省去争执' },
        ],
        links: ['a2'],
      },
      {
        id: 'a2', row: 5, col: 0, kind: 'step',
        label: { zh: '菈丽雅线②：保住两人、解决两人、再让尤文娜出局，计划 ≥4' },
        requires: [{ zh: '菈丽雅信任已成立' }],
        effects: [
          { zh: '必须保住：尊使-117（城墙炮台旁）、布拉内克·扎尔科夫军士（官邸门口执勤）' },
          { zh: '必须解决：伊西蒙德·苏尔贝克上尉（城墙／前哨执勤）、卡米拉·德莱夫斯塔女爵（宫殿内）' },
          { zh: '让尤文娜出局：与菈丽雅同上城墙，当场把她拿下' },
          { zh: '两条加分论据：指挥总部未被炸毁、防空炮组修好（找炮台旁的尊使-117修）' },
          { zh: '计数到 4 才能在议会执行她的方案' },
        ],
        links: ['turret'],
      },
      {
        id: 'turret', row: 6, col: 0, kind: 'step',
        label: { zh: '防空炮：城墙炮组被蓄意破坏，找炮台旁的尊使-117修' },
        effects: [
          { zh: '炮组“不需要维修”却打不响——是内鬼做的手脚，本身就是一条叛国证据' },
          { zh: '到城墙炮台找尊使-117修复：对菈丽雅线算一条论据；对尤文娜线是“处理他”的筹码' },
        ],
        links: ['jarub'],
      },
      {
        id: 'b1', row: 4, col: 2, kind: 'branch',
        label: { zh: '尤文娜线①：确认“埃拉娜”就是她，并说服她信任你' },
        requires: [{ zh: '已揭开叛徒代号“埃拉娜”，靠前哨铁证或审问' }],
        effects: [
          { zh: '接头在城墙；入伙相关判定只判一次，失败后本轮很难再谈' },
          { zh: '她要你在议会替她拉多数，换与审判庭谈判的筹码' },
        ],
        links: ['b2'],
      },
      {
        id: 'b2', row: 5, col: 2, kind: 'step',
        label: { zh: '尤文娜线②：保住伊西蒙德与卡米拉，处理其余两人，再拉菈丽雅倒戈，叛国证据 ≥3' },
        requires: [{ zh: '尤文娜已信任你' }],
        effects: [
          { zh: '保住：伊西蒙德·苏尔贝克（城墙／前哨）、卡米拉·德莱夫斯塔（宫殿内）' },
          { zh: '处理：尊使-117（城墙炮台旁）、布拉内克·扎尔科夫（官邸门口）' },
          { zh: '拉菈丽雅倒戈需要“真正有分量的理由”，空口说不动' },
          { zh: '叛国证据 3 条：援军真相、防空炮被蓄意破坏、暗藏的音阵传输器' },
        ],
        links: ['b3'],
      },
      {
        id: 'b3', row: 6, col: 2, kind: 'branch',
        label: { zh: '尤文娜线③：宫殿大门主控代码——找菈丽雅要，不是捡的' },
        requires: [{ zh: '目标“宫殿大门通行代码”已亮起；菈丽雅信任已成立' }],
        effects: [
          { zh: '到城墙或指挥总部找菈丽雅，选“你知道控制城门的主控代码吗？”' },
          { zh: '她先回“与机魂沟通是尊使-117的职责”，随后仍把代码写在纸上撕给你 → 目标“寻找主控代码”完成' },
          { zh: '把纸条交给尤文娜；这一步不做，谈判线打不开城门' },
          { zh: '信任没建立时这句选项不出现；单找尊使-117拿不到代码' },
        ],
        links: ['jarub'],
      },
      {
        id: 'jarub', row: 7, col: 1, kind: 'branch',
        label: { zh: '夺剑①：剑存在前哨且有守卫，去找惯偷雅鲁布' },
        requires: [{ zh: '已知道剑的存放处，靠菈丽雅指点或前哨探查' }],
        effects: [
          { zh: '目标“夺取圣物”。剑不在塞贝里安手上，前哨派人看守' },
          { zh: '找雅鲁布军士：梅罗夫第32团，站岗的小个子' },
          { zh: '第一句先提醒“小心苏尔贝克上尉，他盯上你了”——不提醒，伊西蒙德会先对他下手，线断' },
          { zh: '再谈他的“见不得光的绝活”，他才答应帮忙' },
        ],
        links: ['sword2'],
      },
      {
        id: 'sword2', row: 8, col: 1, kind: 'step',
        label: { zh: '夺剑②：两种时机，得手后到医院旁接剑' },
        requires: [{ zh: '雅鲁布答应协助' }],
        effects: [
          { zh: '方案甲 引开守卫：你到存放处引开守卫，他下手，需先知道存放位置' },
          { zh: '方案乙 趁空袭：总部遭轰炸、场面混乱时没人注意他，需先知道空袭' },
          { zh: '得手后到“医院旁”找他接剑' },
          { zh: '坑：剑丢且随从仍各执一词时，塞贝里安会指控你偷剑并处决 → 票仓必须先稳住' },
        ],
        links: ['council'],
      },
      {
        id: 'council', row: 9, col: 1, kind: 'branch',
        label: { zh: '军事议会：两派硬互斥，先攒够计数再摊牌' },
        effects: [
          { zh: '菈丽雅计划 ≥4 → 走甲；叛国证据 ≥3 且尤文娜未被捕 → 走乙；两边都没攒够 → 带着热熔炸弹选第三项炸装置' },
          { zh: '一方取得多数，另一方的支线目标全部判失败，不可挽回' },
        ],
        links: ['decision_a', 'decision_b', 'fallback'],
      },
      {
        id: 'decision_a', row: 10, col: 0, kind: 'outcome',
        label: { zh: '决议甲：执行菈丽雅方案，联合守城' },
        requires: [{ zh: '菈丽雅计划 ≥4' }],
        effects: [
          { zh: '完成“争取盟友”与《生死之间》' },
          { zh: '成就 111「家族优先」；塞贝里安被带出循环、回旗舰' },
        ],
        links: ['final'],
      },
      {
        id: 'decision_b', row: 10, col: 2, kind: 'outcome',
        label: { zh: '决议乙：采纳尤文娜方案，与审判庭谈判' },
        requires: [{ zh: '叛国证据 ≥3，且尤文娜未被拘捕' }],
        effects: [
          { zh: '完成“秘密谈判”与《生死之间》' },
          { zh: '成就 110「义举」' },
        ],
        links: ['final'],
      },
      {
        id: 'fallback', row: 10, col: 1, kind: 'outcome',
        label: { zh: '议会兜底：背包里带上热熔炸弹，直接炸循环核心' },
        requires: [{ zh: '背包中有热熔炸弹（展区里能捡到）；两条议会线都不走' }],
        effects: [
          { zh: '议会上选【放置热熔炸弹】“是时候处理掉这个异形秽物了”，选中即破环，不需要额外检定' },
          { zh: '两条支线全部判失败，拿不到 110／111 成就' },
        ],
        links: ['final'],
      },
      {
        id: 'final', row: 11, col: 1, kind: 'step',
        label: { zh: '城门口决战：清空围攻守卫，循环开始崩解' },
        effects: [
          { zh: '塞贝里安一旦战死，本轮仍归零' },
          { zh: '把敌人打空 → 破环' },
        ],
        links: ['trazyn'],
      },
      {
        id: 'trazyn', row: 12, col: 1, kind: 'branch',
        label: { zh: '无限者特拉金现身揭底：宫殿与围城都是硬光复刻，剑是赝品' },
        effects: [
          { zh: '与塞贝里安交手时，凯恩的猩红之舞当场崩裂成碎片——所谓圣物只是硬光赝品' },
          { zh: '他放你走，但菈丽雅必须留下' },
        ],
        links: ['end_a', 'end_b', 'end_c'],
      },
      {
        id: 'end_a', row: 13, col: 0, kind: 'end',
        label: { zh: '收场甲：带着菈丽雅脱身' },
        effects: [{ zh: '菈丽雅随你离开，王朝守城线收束' }],
        links: ['fin'],
      },
      {
        id: 'end_b', row: 13, col: 2, kind: 'end',
        label: { zh: '收场乙：把菈丽雅留在循环里' },
        effects: [{ zh: '你独自脱身，菈丽雅被留下' }],
        links: ['fin'],
      },
      {
        id: 'end_c', row: 13, col: 1, kind: 'end',
        label: { zh: '收场丙：炸掉循环装置强行终止' },
        effects: [{ zh: '装置崩解，两派方案都没有走到终点' }],
        links: ['fin'],
      },
      {
        id: 'fin', row: 14, col: 1, kind: 'end',
        label: { zh: '循环终结，回到旗舰' },
        effects: [
          { zh: '《生死之间》收束，转入后续剧情线' },
          { zh: '未拿到的支线成就不可补，只能读档回溯' },
        ],
        links: [],
      },
    ],
  },
]);
