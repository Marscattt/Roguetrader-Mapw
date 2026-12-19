// 玩家角色特性（BlueprintFeature）。目前只收录调查点 / 剧情明确给到的特性，
// 名称、描述、效果全部来自游戏本地化与蓝图组件，不手写数值。
// 键名约定：kebab-case 稳定 id，location.js 用 "特性：<中文名>" 反查。
window.KORONUS_TRAITS = {
  meta: {
    note: "特性来自 BlueprintFeature 的 m_DisplayName / m_Description 与 AddStatBonus 组件；guid 为蓝图 AssetId。",
  },
  traits: {
    "kings-herald": {
      id: "kings-herald",
      guid: "54f85c7e758a4387a89ec2685a5cd90b",
      blueprint: "KingsHerald_feature",
      name: {
        zh: "扭曲之王的先驱者",
        en: "Herald of the King of Distortion",
      },
      description: {
        zh: "在这场冲突之中，被一部分人称为“扭曲之王”的神秘实体赋予了它的先驱无与伦比的力量。有的时候，行商浪人的运气会好得难以置信，而在这种时候，现场目击者的记忆总是会出现古怪的偏差。有些人还能记得事情发生的原貌，而另一些人则会回想起截然不同的情况，而且这些情况对领主舰长极其不利。不过，科罗努斯扩区从来不缺白痴和疯子，不是吗？",
        en: "A mysterious entity, referred to by some as the King of Distortion, granted immense power to its herald in this conflict. Sometimes the Rogue Trader was stuck with incredible luck that was accompanied by strange discrepancies in the memories of its witnesses — while some remembered events as they actually transpired, others recalled different circumstances, much less favourable to the Lord Captain. But the Expanse is filled with fools and madmen, is it not?",
      },
      effects: [
        { stat: { zh: "知识（亚空间）", en: "Lore (Warp)" }, value: 6 },
        { stat: { zh: "感知", en: "Perception" }, value: 3 },
      ],
      source: {
        zh: "恶咒滩涂 · 大陆世界（琥珀世界）调查点 → 星系异常点「扭曲之王」对话，向国王宣誓效忠",
        en: "Litoribum Maledicta · Continental World (Amberworld) investigation → the \"King of Distortion\" anomaly, swear fealty to the King",
      },
    },
    "triumph-of-faith": {
      id: "triumph-of-faith",
      guid: "ff55a27ace984888933bc9e35d24740f",
      blueprint: "PR_StellaBanishedDemon_buff",
      name: {
        zh: "信仰的凯旋",
        en: "Triumph of Faith",
      },
      description: {
        zh: "被斯特拉的「圣环闪耀：诅咒」命中时，绝大多数恶魔会立即死亡。异常强大的生物不受影响。",
        en: "When hit by Stella's Halo Flare: Malediction, most daemons die instantly. Exceptionally powerful creatures are not affected.",
      },
      effects: [],
      source: {
        zh: "主线 8 · 鲜血铸就的牢笼：斯特拉以圣火放逐恶魔、并且自己活下来才拿到",
        en: "Main quest 8 · A Prison Built on Blood: granted only if Stella banishes the daemon with the sacred fire and survives",
      },
    },
    "legacy-of-the-dead": {
      id: "legacy-of-the-dead",
      guid: "e577ce585cb24ba48b7ac40074aa29d9",
      blueprint: "Ch01_RogueTradersHeritage_Feature",
      name: {
        zh: "逝者的遗产",
        en: "Legacy of the Dead",
      },
      description: {
        zh: "任意角色在战斗中首次使用英雄壮举或背水一战时，会分别赋予所有盟友「欣欣向荣」（获得 3×决心 点临时生命值）或「坚毅果决」（造成的暴击伤害提高决心%）效果。此效果每场战斗只能触发一次，持续至战斗结束。当其中一种效果触发之后，另一种效果将无法触发。",
        en: "The first use of a heroic act or a desperate measure grants each party member the \"welfare and prosperity\" (+3 × resolve temporary wounds) or \"resolute judgement\" (+resolve% critical damage) effect, respectively. The effect is triggered once per combat and lasts until the end of combat. If one of the effects is triggered, the other becomes unavailable.",
      },
      effects: [],
      source: {
        zh: "DLC1 · 地下墓穴（西奥多拉夫人的葬礼）：与忏悔者的仪式对话中，将圣物放回西奥多拉夫人的骨灰盒（或选择自己保管）后获得",
        en: "DLC1 · Crypt (Lady Theodora's funeral): granted by the Confessor during the funeral rite dialogue after returning the relic to Lady Theodora's urn (or choosing to keep it)",
      },
    },
    "inquisitors-goodwill": {
      id: "inquisitors-goodwill",
      guid: "58a0917971734fbfa49d3e83df60cfbc",
      name: {
        zh: "审判庭的善意",
        en: "Goodwill of the Inquisition",
      },
      description: {
        zh: "大审判官卡尔卡扎为冯·瓦兰修斯王朝提供了庇护，保障了王朝的各种特权与利益。",
        en: "The patronage of Lord Inquisitor Calcazar guarantees special privileges and various benefits for the von Valancius dynasty.",
      },
      effects: [
        { stat: { zh: "殖民地奢靡", en: "Colony contentment" }, value: 2 },
        { stat: { zh: "殖民地效率", en: "Colony efficiency" }, value: 2 },
        { stat: { zh: "殖民地安全", en: "Colony security" }, value: 2 },
      ],
      source: {
        zh: "第二章章末寝宫密谈：在报酬谈判中通过不可能难度的商业检定。若本对话中的回答已使审判庭容忍计数降为负数，该检定选项不会出现。",
        en: "End-of-Chapter-2 private talk in the quarters: pass the Impossible Commerce check during the reward negotiation. If answers in this dialogue have already lowered the Inquisition tolerance counter below zero, the check option does not appear.",
      },
    },
    "ceremony-cassia": {
      id: "ceremony-cassia",
      guid: "ea8e3f5654ac4f4c95fc65f6a6b1dd69",
      blueprint: "CeremonyHelp_Cassia_trait",
      name: {
        zh: "奥赛罗家族的忠诚",
        en: "Loyalty of House Orsellio",
      },
      description: {
        zh: "奥赛罗家族成员注意到卡西娅·奥赛罗参加了继任颂典，他们对行商浪人的善意表示了感谢。",
        en: "House Orsellio noted the participation of Cassia Orsellio in the Magnae Accessio and have expressed their gratitude to the Rogue Trader.",
      },
      effects: [
        { stat: { zh: "导航者洞察（每座殖民地）", en: "Navigator Insight (per colony)" }, value: 10 }
      ],
      source: {
        zh: "第二章章末继任颂典：选择卡西娅出场（第一席或第二席），特性写入所有现有殖民地及之后新建的殖民地。启动动作按每座殖民地各执行一次，所以额外资源会随当前殖民地数量倍乘，之后每新建一座殖民地还会再触发。",
        en: "End-of-Chapter-2 Magnae Accessio: choose Cassia to attend (first or second place). The trait is added to every current and later colony. Its start action runs once per colony, so the extra reward scales with the number of current colonies and triggers again for every new colony.",
      },
    },
    "ceremony-jae": {
      id: "ceremony-jae",
      guid: "03ef39047fa343a9996461210eb9ef23",
      blueprint: "CeremonyHelp_Jae_trait",
      name: {
        zh: "阴影之中的盟友",
        en: "Friends From the Shadows",
      },
      description: {
        zh: "走私集团注意到婕伊·海达利参加了继任颂典，希望也能赢得行商浪人的青睐。",
        en: "The smugglers' syndicates noted the participation of Jae Heydari in the Magnae Accessio and hope to win the favour of the Rogue Trader.",
      },
      effects: [
        { stat: { zh: "卡斯巴利卡声望（每座殖民地）", en: "Kasballica reputation (per colony)" }, value: 3000 }
      ],
      source: {
        zh: "第二章章末继任颂典：选择婕伊出场（第一席或第二席），特性写入所有现有殖民地及之后新建的殖民地。启动动作按每座殖民地各执行一次，所以额外资源会随当前殖民地数量倍乘，之后每新建一座殖民地还会再触发。",
        en: "End-of-Chapter-2 Magnae Accessio: choose Jae to attend (first or second place). The trait is added to every current and later colony. Its start action runs once per colony, so the extra reward scales with the number of current colonies and triggers again for every new colony.",
      },
    },
    "ceremony-yrliet": {
      id: "ceremony-yrliet",
      guid: "9a0554fdb0ac4529b76318b5e803a865",
      blueprint: "CeremonyHelp_Yrliet_trait",
      name: {
        zh: "禁忌的利益",
        en: "Forbidden Interests",
      },
      description: {
        zh: "对异形文化感兴趣的禁忌团体注意到伊莉耶特·拉娜维丝参加了继任颂典，于是开始寻求行商浪人的赞助。",
        en: "Subjects with an interest in the forbidden xenos culture have noted the participation of Yrliet Lanaevyss in the Magnae Accessio and are looking to the Rogue Trader for patronage.",
      },
      effects: [
        { stat: { zh: "异形科技（每座殖民地）", en: "Xenotech (per colony)" }, value: 6 }
      ],
      source: {
        zh: "第二章章末继任颂典：选择伊莉耶特出场（第一席或第二席），特性写入所有现有殖民地及之后新建的殖民地。启动动作按每座殖民地各执行一次，所以额外资源会随当前殖民地数量倍乘，之后每新建一座殖民地还会再触发。",
        en: "End-of-Chapter-2 Magnae Accessio: choose Yrliet to attend (first or second place). The trait is added to every current and later colony. Its start action runs once per colony, so the extra reward scales with the number of current colonies and triggers again for every new colony.",
      },
    },
    "ceremony-abelard": {
      id: "ceremony-abelard",
      guid: "a3a94192f1f749148d8fc0d3cfaec636",
      blueprint: "CeremonyHelp_Abelard_trait",
      name: {
        zh: "老当益壮",
        en: "Old Blood",
      },
      description: {
        zh: "王朝的老仆人注意到阿贝拉德·韦尔森参加了继任颂典，对行商浪人重视老臣的态度赞赏不已。",
        en: "The old servants of the dynasty noted the participation of Abelard Werserian in the Magnae Accessio and appreciate such distinguished continuity.",
      },
      effects: [
        { stat: { zh: "殖民地效率", en: "Colony efficiency" }, value: 1 }
      ],
      source: {
        zh: "第二章章末继任颂典：选择阿贝拉德出场（第一席或第二席），特性写入所有现有殖民地及之后新建的殖民地。效率 +1 等于产出 +10%：写入每座殖民地时会立刻按该殖民地已完成项目补发一次产量增量（ceil(原产量×1.1)−原产量），之后永久按 +10% 产出；补发的资源种类和数量取决于当时已完工的项目，不是固定值。",
        en: "End-of-Chapter-2 Magnae Accessio: choose Abelard to attend (first or second place). The trait is added to every current and later colony. Efficiency +1 means +10% output: each colony immediately receives the output difference for every finished project (ceil(base × 1.1) − base), then future output stays at +10%. The actual resources depend on finished projects and are not fixed.",
      },
    },
    "ceremony-argenta": {
      id: "ceremony-argenta",
      guid: "976dc4fdb1724f79a34c3b6375ebea50",
      blueprint: "CeremonyHelp_Argenta_trait",
      name: {
        zh: "信仰之人的忠诚",
        en: "Loyalty of the Faithful",
      },
      description: {
        zh: "忠诚的臣民注意到阿洁塔修女参加了继任颂典，他们为此欢欣不已。",
        en: "Faithful subjects noted the participation of Sister Argenta in the Magnae Accessio and rejoice.",
      },
      effects: [
        { stat: { zh: "殖民地奢靡", en: "Colony contentment" }, value: 1 }
      ],
      source: {
        zh: "第二章章末继任颂典：选择阿洁塔出场（第一席或第二席），特性写入所有现有殖民地及之后新建的殖民地。",
        en: "End-of-Chapter-2 Magnae Accessio: choose Argenta to attend (first or second place). The trait is added to every current and later colony.",
      },
    },
    "ceremony-eogann": {
      id: "ceremony-eogann",
      guid: "93006861d8574dcbba3274894b8dfdb8",
      blueprint: "CeremonyHelp_Eogann_Manipulus_Trait",
      name: {
        zh: "STC优化",
        en: "STC Optimisation",
      },
      description: {
        zh: "机械修会对特级基因士伊奥贡·费布鲁斯参加继任颂典一事给予了高度认可，这使得冯·瓦兰修斯属地内所有产业的生产效率都得到了提升。由此产生的劳动力短缺问题，则通过投入大批全新的机仆得以解决。",
        en: "The Adeptus Mechanicus looked favourably on the participation of Genetor Extremis Eogunn Februs in the Magnae Accessio ceremony, which led to an increase in the efficiency of all industries in the von Valancius protectorate. The resulting labour shortage was addressed by the commissioning of a huge number of new servitors.",
      },
      effects: [
        { stat: { zh: "殖民地奢靡", en: "Colony contentment" }, value: -1 },
        { stat: { zh: "殖民地效率", en: "Colony efficiency" }, value: 2 },
        { stat: { zh: "殖民地安全", en: "Colony security" }, value: 1 }
      ],
      source: {
        zh: "第二章章末继任颂典：选择伊奥贡出场（第一席或第二席），特性写入所有现有殖民地及之后新建的殖民地。效率 +2 等于产出 +20%：写入每座殖民地时会立刻按该殖民地已完成项目补发一次产量增量（ceil(原产量×1.2)−原产量），之后永久按 +20% 产出；补发的资源种类和数量取决于当时已完工的项目，不是固定值。",
        en: "End-of-Chapter-2 Magnae Accessio: choose Eogann to attend (first or second place). The trait is added to every current and later colony. Efficiency +2 means +20% output: each colony immediately receives the output difference for every finished project (ceil(base × 1.2) − base), then future output stays at +20%. The actual resources depend on finished projects and are not fixed.",
      },
    },
    "ceremony-heinrix": {
      id: "ceremony-heinrix",
      guid: "8fb56852c3314df481bea7502d89020d",
      blueprint: "CeremonyHelp_Heinrix_trait",
      name: {
        zh: "忠诚之人的守望",
        en: "Vigil of the Loyal",
      },
      description: {
        zh: "帝国警惕的仆人们注意到海因里希·冯·卡洛克斯参加了继任颂典，所有人都做好了准备，以更加勤奋的态度为帝国服务。",
        en: "The vigilant servants of the Imperium have noted the participation of Heinrix van Calox in the Magnae Accessio and are ready to serve with even greater diligence.",
      },
      effects: [
        { stat: { zh: "殖民地安全", en: "Colony security" }, value: 2 }
      ],
      source: {
        zh: "第二章章末继任颂典：选择海因里希出场（第一席或第二席），特性写入所有现有殖民地及之后新建的殖民地。",
        en: "End-of-Chapter-2 Magnae Accessio: choose Heinrix to attend (first or second place). The trait is added to every current and later colony.",
      },
    },
    "ceremony-idira": {
      id: "ceremony-idira",
      guid: "ddfaa5b581cf472da0765c8021a68355",
      blueprint: "CeremonyHelp_Idira_trait",
      name: {
        zh: "自由思想者",
        en: "Freethinkers",
      },
      description: {
        zh: "有权有势、思想自由的贵族注意到伊迪拉·特拉斯参加了继任颂典，由此对宽容的行商浪人产生了好感。",
        en: "Powerful and free-thinking aristocrats have noted the participation of Idira Tlass in the Magnae Accessio and took a liking to the tolerant Rogue Trader.",
      },
      effects: [
        { stat: { zh: "殖民地奢靡", en: "Colony contentment" }, value: 2 },
        { stat: { zh: "殖民地安全", en: "Colony security" }, value: -1 }
      ],
      source: {
        zh: "第二章章末继任颂典：选择伊迪拉出场（第一席或第二席），特性写入所有现有殖民地及之后新建的殖民地。",
        en: "End-of-Chapter-2 Magnae Accessio: choose Idira to attend (first or second place). The trait is added to every current and later colony.",
      },
    },
    "ceremony-kibellah": {
      id: "ceremony-kibellah",
      guid: "54988cab27af4bf083e5f18b36a944cd",
      blueprint: "CeremonyHelp_Kibellah_trait",
      name: {
        zh: "不死之神的呼唤",
        en: "Call of the Undying One",
      },
      description: {
        zh: "热忱的信徒们注意到绮贝菈参加了行商浪人的继任颂典，他们开始狂热地肃清行商浪人的领地中的一切邪恶势力。",
        en: "The religious zealots have noted Kibellah's participation in the Magnae Accessio and have begun fervently exterminating the wicked in the Rogue Trader's domain.",
      },
      effects: [
        { stat: { zh: "殖民地奢靡", en: "Colony contentment" }, value: -1 },
        { stat: { zh: "殖民地安全", en: "Colony security" }, value: 2 }
      ],
      source: {
        zh: "第二章章末继任颂典：选择绮贝菈出场（第一席或第二席），特性写入所有现有殖民地及之后新建的殖民地。",
        en: "End-of-Chapter-2 Magnae Accessio: choose Kibellah to attend (first or second place). The trait is added to every current and later colony.",
      },
    },
    "ceremony-pasqal": {
      id: "ceremony-pasqal",
      guid: "d1dab51790074644820325832582cb88",
      blueprint: "CeremonyHelp_Pascal_trait",
      name: {
        zh: "欧姆尼塞亚的赞许",
        en: "The Omnissiah's Approval",
      },
      description: {
        zh: "机械修会的成员注意到帕斯卡·哈努曼参加了继任颂典，所有人都在向欧姆尼塞亚祈祷，祝愿行商浪人的王朝日益繁荣。",
        en: "The Adeptus Mechanicus has noted the participation of Pasqal Haneumann in the Magnae Accessio and offered prayers to the Omnissiah for the prosperity of the Rogue Trader's colonies.",
      },
      effects: [
        { stat: { zh: "殖民地效率", en: "Colony efficiency" }, value: 2 }
      ],
      source: {
        zh: "第二章章末继任颂典：选择帕斯卡出场（第一席或第二席），特性写入所有现有殖民地及之后新建的殖民地。效率 +2 等于产出 +20%：写入每座殖民地时会立刻按该殖民地已完成项目补发一次产量增量（ceil(原产量×1.2)−原产量），之后永久按 +20% 产出；补发的资源种类和数量取决于当时已完工的项目，不是固定值。",
        en: "End-of-Chapter-2 Magnae Accessio: choose Pasqal to attend (first or second place). The trait is added to every current and later colony. Efficiency +2 means +20% output: each colony immediately receives the output difference for every finished project (ceil(base × 1.2) − base), then future output stays at +20%. The actual resources depend on finished projects and are not fixed.",
      },
    },
    "ceremony-solomorn": {
      id: "ceremony-solomorn",
      guid: "16032e30ba76415eb661cc6148c802a2",
      blueprint: "CeremonyHelp_Solomorn_trait",
      name: {
        zh: "帝国法典之声",
        en: "Voice of the Lex Imperialis",
      },
      description: {
        zh: "遵纪守法的臣民们注意到索罗蒙·安萨监察官参加了继任颂典，从而更加严格留意行商浪人领地内一切违法乱纪行为。",
        en: "Law-abiding subjects noted the participation of Proctor Solomorne Anthar in the Magnae Accessio and began keeping a sterner eye on any violations taking place in the Rogue Trader's domain.",
      },
      effects: [
        { stat: { zh: "殖民地奢靡", en: "Colony contentment" }, value: 1 },
        { stat: { zh: "殖民地安全", en: "Colony security" }, value: 1 }
      ],
      source: {
        zh: "第二章章末继任颂典：选择索罗蒙出场（第一席或第二席），特性写入所有现有殖民地及之后新建的殖民地。",
        en: "End-of-Chapter-2 Magnae Accessio: choose Solomorn to attend (first or second place). The trait is added to every current and later colony.",
      },
    },
    "ceremony-stella": {
      id: "ceremony-stella",
      guid: "91ea51d3ddd7464b9e45ab9d9e7588a7",
      blueprint: "CeremonyHelp_Stella_Trait",
      name: {
        zh: "信仰之焰",
        en: "Flames of Faith",
      },
      description: {
        zh: "这位圣迹士在继任颂典上的预言已传遍行商浪人的领地。臣民中的狂热信徒纷纷手执铁锤出动，要镇压一切形式的自由思想与忤逆之举。",
        en: "Word of the Miraculist's prophecy at the Magnae Accessio has spread through the Rogue Trader's domain. Zealous believers from among {mf|his|her} subjects have set forth, hammer in hand, to quash any manner of freethinking or disobedience.",
      },
      effects: [
        { stat: { zh: "殖民地奢靡", en: "Colony contentment" }, value: 1 },
        { stat: { zh: "殖民地效率", en: "Colony efficiency" }, value: -1 },
        { stat: { zh: "殖民地安全", en: "Colony security" }, value: 1 }
      ],
      source: {
        zh: "第二章章末继任颂典：选择斯特拉出场（第一席或第二席），特性写入所有现有殖民地及之后新建的殖民地。效率 −1 等于产出 −10%：写入每座殖民地时会立刻按该殖民地已完成项目扣回一次产量差（ceil(原产量)−ceil(原产量×0.9)），之后永久按 −10% 产出。",
        en: "End-of-Chapter-2 Magnae Accessio: choose Stella to attend (first or second place). The trait is added to every current and later colony. Efficiency −1 means −10% output: each colony immediately loses the output difference for every finished project (ceil(base) − ceil(base × 0.9)), then future output stays at −10%.",
      },
    },
    "gaprak-trade-envoy": {
      id: "gaprak-trade-envoy",
      guid: "95449eb6ab6346388c4ab664a540b1db",
      blueprint: "GaprackClercs_trait",
      name: {
        zh: "贾帕克家族的贸易代表",
        en: "Traders of House Gaprak",
      },
      description: {
        zh: "贾帕克家族的贸易代表以行商浪人的名义，参与了异形造物的贸易活动。",
        en: "Trade representatives of House Gaprak have become involved in the trade of xenos artefacts by the grace and in the name of the Rogue Trader.",
      },
      effects: [
        { stat: { zh: "殖民地奢靡", en: "Colony contentment" }, value: 1 },
      ],
      source: {
        zh: "第二章章末继任颂典让伊莉耶特出场后，在后续贾帕克相关对话选择专属回答获得。",
        en: "Granted by Yrliet's exclusive answer in the later Gaprak dialogue after she attends the Magnae Accessio.",
      },
    },
  },
};
