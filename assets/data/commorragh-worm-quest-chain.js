// 《搅动的蠕虫》：第三章科摩罗的异端支线。
// 全部措辞取自游戏内汉化：任务标题与描述、四条目标、粉色惧妖、释放魔尘、
// 利刃碎片与混沌祭坛、尖啸者与恶棍、亚空间抑制器。
window.KORONUS_WORM_CHAIN = {
  id: "commorragh-worm",
  questId: "482cf8a2d2884ae6a54e68f6c858ee3e",
  title: { zh: "搅动的蠕虫", en: "The Worm Churns" },
  subtitle: { zh: "第三章 · 科摩罗 · 异端线六步", en: "Chapter 3 · Dark City · Heretical six steps" },
  intro: {
    zh: "任务描述写得很直白：亚空间诸神回应了行商浪人的呼唤，提出了条件，行商浪人必须想办法撕裂破坏科摩罗，让混沌再次入侵，原初真理会协助它忠诚的仆人。前置在头两章：第一章拿到异端利刃的碎片并“将利刃碎片藏起来，以备后用”，把第二块碎片也找到；第二章“将两块锋刃碎片放在祭坛上”。做完这些，第三章裂隙里的抑制器才会变成可破坏状态，破坏的那一刻才算接上任务。",
    en: "The description is plain: the warp gods answered the Rogue Trader's call and set terms; the Dark City must be torn open so Chaos can pour in. Prerequisites sit in the first two chapters.",
  },
  footnote: {
    zh: "任务完成文本写的是““致命饥渴”教派的竞技场已经坍塌，被新的动荡撕成了碎片”，收尾点在竞技场，不在塔顶。塔顶那台亚空间抑制器是后续异端路线的独立抉择，不进这条任务。离开科摩罗前进第四章，没做完的部分会直接判失败。",
    en: "The completion text says the arena of the Cult of the Lethal Hunger has collapsed. The quest ends in the arena.",
  },
  trigger: {
    mapId: "remaining-5c8e034e526a",
    nodeId: "remaining-5c8e034e526a-worm-1",
    map: { zh: "裂隙", en: "The Chasm" },
    title: { zh: "裂隙深处的抑制器 · 破坏即触发", en: "Stifler in the Chasm · Break to start" },
    note: {
      zh: "目标文案写的是“在裂隙深处的某个地方，有一台被称为“抑制器”的装置，它可以阻止混沌势力入侵科摩罗。必须摧毁这台装置”。它在裂隙主区的外缘，不在解剖歌剧院、也不在深坑。靠近后图标从放大镜变成手形，破坏时会出现一只粉色惧妖，把条件摆出来，同意之后任务才写进日志。",
      en: "The objective text says the stifler sits somewhere deep in the Chasm and blocks Chaos from entering the Dark City. It is on the outer edge of the main area.",
    },
  },
  steps: [
    {
      n: 1,
      role: "trigger",
      mapId: "remaining-5c8e034e526a",
      nodeId: "remaining-5c8e034e526a-worm-1",
      map: { zh: "裂隙", en: "The Chasm" },
      title: { zh: "裂隙 · 找到抑制器并将其摧毁", en: "Chasm · Find and destroy the stifler" },
      note: {
        zh: "这一步与触发是同一个动作。破坏主区外缘那台抑制器后，粉色惧妖出现并提出条件，答应它，日志里同时挂上四条目标。",
        en: "Same action as the trigger: break the stifler, the Pink Horror appears, accept the terms and all four objectives enter the journal.",
      },
    },
    {
      n: 2,
      role: "step",
      mapId: "remaining-b5c24935fd47",
      nodeId: "remaining-b5c24935fd47-worm-2",
      map: { zh: "解剖歌剧院", en: "Anatomical Opera" },
      title: { zh: "解剖歌剧院 · 装置一", en: "Opera · Device 1" },
      note: {
        zh: "目标文案：“解剖歌剧院充满了危险实验的邪恶造物，只要进行小小的破坏行动，就可以让亚空间的力量在黑暗灵族的堡垒中心扎根”。装置在血伶人特万提亚斯的场地两侧，要先在竞技场赢下两轮把他逼出来，他才放开侧区；侧区开放后跟他交涉换回被扣下的队友，通道尽头那台裹着紫色粉尘的终端就是第一处。",
        en: "Objective text: the Anatomical Opera is full of vile creations from dangerous experiments; a little sabotage lets the warp take root in the heart of the Drukhari fortress.",
      },
    },
    {
      n: 3,
      role: "step",
      mapId: "remaining-b5c24935fd47",
      nodeId: "remaining-b5c24935fd47-worm-3",
      map: { zh: "解剖歌剧院", en: "Anatomical Opera" },
      title: { zh: "解剖歌剧院 · 装置二", en: "Opera · Device 2" },
      note: {
        zh: "另一侧的通道尽头是第二台终端，同样裹着紫色粉尘，和周围的手术台区分得很清楚。两处都按下去，歌剧院的进度才算走完一半。",
        en: "The passage on the other side ends at the second console, also wrapped in purple dust.",
      },
    },
    {
      n: 4,
      role: "step",
      mapId: "remaining-b5c24935fd47",
      nodeId: "remaining-b5c24935fd47-worm-4",
      map: { zh: "解剖歌剧院", en: "Anatomical Opera" },
      title: { zh: "解剖歌剧院 · 装置三（后方区域）", en: "Opera · Device 3" },
      note: {
        zh: "第二场竞技场打完之后特万提亚斯准备抽身，他场地后方的区域这时才开，第三台终端在那一带。三处全部按完，歌剧院这一项才判完成；少一处任务不推进。",
        en: "After the second arena round Tervantias tries to leave and the area behind his stage opens; the third console is there. All three must be done.",
      },
    },
    {
      n: 5,
      role: "step",
      mapId: "remaining-827007d6406b",
      nodeId: "remaining-827007d6406b-worm-5",
      map: { zh: "深坑", en: "The Pit" },
      title: { zh: "深坑 · 向亚空间诸神献上祭品", en: "Pit · Sacrifice to the warp gods" },
      note: {
        zh: "目标文案：“凡人的灵魂是献给亚空间真神与真神子嗣的慷慨礼物。那些尖啸者可以成为合适的祭品，让行商浪人获得逃出诅咒之地的力量”。回深坑接手尖啸者、取代他们的首领“恶棍”，让尖啸者认你为首领之后，异端选项里才出现把他们献出去的选项。没接手就去找尖啸者，选项不会出现。",
        en: "Objective text: mortal souls are a generous gift to the true gods. The Shriekers make suitable offerings. Take the Pit from their leader first.",
      },
    },
    {
      n: 6,
      role: "final",
      mapId: "commorragh",
      nodeId: "commorragh-worm-6",
      map: { zh: "竞技场", en: "The Arena" },
      title: { zh: "竞技场 · 释放魔尘", en: "Arena · Release the dust" },
      note: {
        zh: "目标文案：“亚空间的力量将会指引行商浪人攻击何处。只要破坏了那台装置，科摩罗就会再次发生分裂”。第三次进竞技场把最后一场打完，敌人全灭后给出选项，选“释放魔尘”，竞技场这台亚空间抑制器当场失效，任务收尾。选别的分支任务就废了。",
        en: "Objective text: the warp will guide the Rogue Trader where to strike. Break the device and the Dark City splits again. Pick [Release the dust] after the last fight.",
      },
    },
  ],
};
