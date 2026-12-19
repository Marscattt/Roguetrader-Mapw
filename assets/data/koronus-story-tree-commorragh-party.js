/* 科摩罗 · 队友入队优先级（单开一页）
   数据来源：blueprints_RT.json 里 FindCompanionsPreparatuion /
   FindCompanionsPreparatuionStage2 / ChasmCompanionsCounter，以及 Reunion_quest 的 addendum 目标。
   追加到 KORONUS_STORY_TREES_COMMORRAGH，使科摩罗地图的剧情任务树多出一个页签。 */
(function () {
  const cand = (id, col, who, effect, badge, tone) => ({
    id, row: 1, col, kind: "branch",
    label: { zh: who },
    requires: [],
    effects: [{ zh: effect }],
    badge: { zh: badge, tone: tone || "check" },
    links: col < 6 ? ["c" + (col + 2)] : ["result"],
    options: []
  });

  const TREE = {
    meta: {
      id: "commorragh-party-priority",
      title: { zh: "科摩罗 · 队友入队优先级", en: "Commorragh · Companion Priority" },
      subtitle: { zh: "失散队友的入队顺序 · 2 人硬上限 · 后续救援路线", en: "Recovery order, the hard cap of 2, and where the rest are rescued" },
      nodeIds: [
        "start", "stage1",
        "c1", "c2", "c3", "c4", "c5", "c6", "c7",
        "result", "unlock2",
        "street", "bottom", "lab",
        "cassia", "heinrix", "kibellah", "idira", "eogan", "ulfar",
        "spire", "done"
      ],
      mapIds: ["commorragh", "remaining-5c8e034e526a"],
      legend: {
        start: { zh: "起点" },
        step: { zh: "阶段 / 机制" },
        branch: { zh: "候选 / 地点" },
        outcome: { zh: "结果" },
        end: { zh: "收束" }
      },
      ui: {
        requiresLabel: { zh: "条件" },
        fit: { zh: "适应窗口" },
        linkMode: { zh: "连线模式" },
        reset: { zh: "重置位置" }
      }
    },
    nodes: [
      {
        id: "start", row: 0, col: 0, kind: "start",
        label: { zh: "进入科摩罗 · 肉堆里醒来" },
        requires: [],
        effects: [
          { zh: "醒来对话结束时执行 FindCompanionsPreparatuion" },
          { zh: "先把计数器 ChasmCompanionsCounter 置 0" }
        ],
        badge: { zh: "计数器归零", tone: "check" },
        links: ["stage1"], options: []
      },
      {
        id: "stage1", row: 0, col: 1, kind: "step",
        label: { zh: "第一阶段 · 首次竞技场战斗（政委 / 恶棍）之前" },
        requires: [],
        effects: [
          { zh: "设计注释：此时不允许超过 2 名同伴" },
          { zh: "只有「此刻在裂隙里」的人进名单，与带了多少人无关" },
          { zh: "除阿洁塔外，每条都要计数 ∈[0,1] 才发可招募标记" }
        ],
        badge: { zh: "硬上限 2 人", tone: "minus" },
        links: ["c1"], options: []
      },
      cand("c1", 0, "① 阿洁塔 · 必占一格", "唯一没有上限检查的分支：只要她在裂隙就 +1", "无检查", "plus"),
      cand("c2", 1, "② 索罗蒙", "通过则 +1 并开启可招募；排位在阿贝拉德之前", "第 2 格常归他", "plus"),
      cand("c3", 2, "③ 阿贝拉德", "计数已满则跳过；他在崩落区", "计数 <2 才发", "check"),
      cand("c4", 3, "④ 伊莉耶特", "计数已满则跳过；裂隙街道的笼位", "计数 <2 才发", "check"),
      cand("c5", 4, "⑤ 帕斯卡", "计数已满则跳过；科摩罗街道", "计数 <2 才发", "check"),
      cand("c6", 5, "⑥ 婕伊", "计数已满则跳过；通常要等弗拉克会面", "计数 <2 才发", "check"),
      cand("c7", 6, "⑦ 佣兵 · ReturnMercsInPit", "同样要计数 <2；前六个占满就没名额", "兜底", "minus"),
      {
        id: "result", row: 2, col: 0, kind: "outcome",
        label: { zh: "第一阶段结果 · 恒为 2 人" },
        requires: [],
        effects: [
          { zh: "满编：阿洁塔 + 索罗蒙" },
          { zh: "无索罗蒙：阿洁塔 + 阿贝拉德 → 再往下顺延" },
          { zh: "无阿洁塔：索罗蒙 + 阿贝拉德" },
          { zh: "被拦下的 FindXxx 不发标记，笼位锁死" }
        ],
        badge: { zh: "2 人", tone: "minus" },
        links: ["unlock2"], options: []
      },
      {
        id: "unlock2", row: 2, col: 1, kind: "step",
        label: { zh: "首次竞技场战斗结束 · 上限解除" },
        requires: [],
        effects: [
          { zh: "政委 / 恶棍 二选一站队的那一场（Obj2_FirstFight）" },
          { zh: "ZanniAboutShow_dialogue 收尾执行 FindCompanionsPreparatuionStage2，完全不查计数器" },
          { zh: "仍在裂隙的 阿贝拉德 / 伊莉耶特 / 帕斯卡 / 索罗蒙 / 婕伊 全部可招募" }
        ],
        badge: { zh: "上限解除", tone: "plus" },
        links: ["street", "bottom", "lab"], options: []
      },
      {
        id: "street", row: 3, col: 0, kind: "branch",
        label: { zh: "街道 / 裂隙" },
        requires: [],
        effects: [
          { zh: "Add1 科摩罗街道找到帕斯卡" },
          { zh: "Add4 裂隙街道找到伊莉耶特" },
          { zh: "Add6 找到婕伊" }
        ],
        badge: null,
        links: ["spire"], options: []
      },
      {
        id: "bottom", row: 3, col: 1, kind: "branch",
        label: { zh: "崩落区（Bottom）" },
        requires: [],
        effects: [
          { zh: "Add3 从崩落区解救阿贝拉德" },
          { zh: "Add10→10_1 尸堆找格雷托→10_2 跟随獒犬，接索罗蒙" },
          { zh: "Add2 让阿洁塔归队" }
        ],
        badge: null,
        links: ["spire"], options: []
      },
      {
        id: "lab", row: 3, col: 2, kind: "branch",
        label: { zh: "解剖歌剧院 · 血伶人实验室" },
        requires: [{ zh: "首次竞技场战斗后与弗拉克对话开入口" }],
        effects: [
          { zh: "先进门取回被剥走的装备" },
          { zh: "笼位控制台开左翼（灵能者）/ 右翼（肉库）" }
        ],
        badge: null,
        links: ["cassia", "heinrix", "kibellah", "idira", "eogan", "ulfar"], options: []
      },
      {
        id: "cassia", row: 4, col: 0, kind: "branch",
        label: { zh: "卡西娅 · 左翼棺柩" },
        requires: [],
        effects: [
          { zh: "Add8_2 找到棺柩 → Add8 帮助卡西娅" },
          { zh: "封在球体 / 展柜里" }
        ],
        badge: { zh: "先找舱", tone: "check" },
        links: ["spire"], options: []
      },
      {
        id: "heinrix", row: 4, col: 1, kind: "branch",
        label: { zh: "海因里希 · 左翼棺柩" },
        requires: [],
        effects: [
          { zh: "Add7_2 找到棺柩 → Add7 释放海因里希" },
          { zh: "关在铁处女式刑具里" }
        ],
        badge: { zh: "先找舱", tone: "check" },
        links: ["spire"], options: []
      },
      {
        id: "kibellah", row: 4, col: 2, kind: "branch",
        label: { zh: "绮贝菈 · 右翼肉库" },
        requires: [],
        effects: [
          { zh: "Add9 解救绮贝菈" },
          { zh: "笼里三个版本（疏离 / 残暴 / 绝望）互相残杀，留谁由你选" }
        ],
        badge: { zh: "三选一", tone: "check" },
        links: ["spire"], options: []
      },
      {
        id: "idira", row: 4, col: 3, kind: "branch",
        label: { zh: "伊迪拉" },
        requires: [],
        effects: [
          { zh: "Add5 解救伊迪拉" },
          { zh: "IdiraLab 幻觉段 + IdiraFreedByHem 状态" }
        ],
        badge: null,
        links: ["spire"], options: []
      },
      {
        id: "eogan", row: 4, col: 4, kind: "branch",
        label: { zh: "伊奥贡 · 技术神甫" },
        requires: [],
        effects: [
          { zh: "Add11 找到 → 11_2 说服他向特万提亚斯道歉" },
          { zh: "Add11_3 检查努恩修斯" }
        ],
        badge: { zh: "三步", tone: "check" },
        links: ["spire"], options: []
      },
      {
        id: "ulfar", row: 4, col: 5, kind: "branch",
        label: { zh: "乌尔法 · 单独牢房" },
        requires: [
          { zh: "第二次会谈后拿到许可" },
          { zh: "持有 UlfarCageKey 钥匙" }
        ],
        effects: [
          { zh: "第二次竞技场战斗之后再回来开门" }
        ],
        badge: { zh: "最晚", tone: "minus" },
        links: ["spire"], options: []
      },
      {
        id: "spire", row: 5, col: 0, kind: "step",
        label: { zh: "尖塔 · EscapeCommorragh" },
        requires: [],
        effects: [
          { zh: "玛拉斋答应开网道门（Addendum_0013）" },
          { zh: "各同伴另有 Passive<名字> etude 负责归队收尾" }
        ],
        badge: null,
        links: ["done"], options: []
      },
      {
        id: "done", row: 5, col: 1, kind: "end",
        label: { zh: "全员归队 · 团聚任务收束" },
        requires: [],
        effects: [
          { zh: "addendum 清空后才允许离开科摩罗" },
          { zh: "没随队 / 已死亡者不会有 FindXxx" }
        ],
        badge: { zh: "完成", tone: "plus" },
        links: [], options: []
      }
    ]
  };

  const prev = Array.isArray(window.KORONUS_STORY_TREES_COMMORRAGH)
    ? window.KORONUS_STORY_TREES_COMMORRAGH
    : [];
  window.KORONUS_STORY_TREES_COMMORRAGH = prev.concat([TREE]);
})();


