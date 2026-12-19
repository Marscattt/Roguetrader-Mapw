// 《梦想与往事》探索者手记：按游戏内线索链排列，而不是按任务日志的目标编号。
// 任务日志只列 3 个目标：码头窗边 → 旧隧道 → 创始人雕像旁的沉思者；
// 殉道之魂号的建筑历史学家戈尔代先给出「旧桥 / 中庭灯塔」两条传闻，
// 中庭小神殿的《灯库的日志》才是真正把主线写进任务日志的触发点。
window.KORONUS_ARCHAEOLOGY_CHAIN = {
  id: "footfall-archeology",
  questId: "4b88ae87c4da46ac9e263707d944dbc3",
  title: { zh: "梦想与往事", en: "Dreams and Stories" },
  subtitle: { zh: "探索者手记 · 触发与四步线索", en: "Seeker's Notes · Trigger and four-step trail" },
  intro: {
    zh: "任务日志只列 3 个目标：码头窗边 → 旧隧道 → 创始人雕像。第二章先在殉道之魂号酒馆找建筑历史学家戈尔代·斯卡托夫，听他讲《德维恩的设计》并选择询问谜语；他会给出旧桥与中庭灯塔两条传闻。真正的任务日志触发点是中庭小神殿的《灯库的日志》，拾取后才会出现「在阿尔法罗霍码头的某扇窗边寻找藏匿处」。",
    en: "The journal lists three objectives: dock window → old tunnel → founder statue. In Chapter 2, first find the architectural historian Gordei Skatov in the Martyr's Endurance tavern and ask him about the riddles; he points you to the old bridge and the atrium lighthouse. The actual journal trigger is the Lantern Cache note in the atrium chapel — only picking it up adds “Search for a cache by a window in the Alpha-Rho Docks.”",
  },
  footnote: {
    zh: "阴影区桥下另有「桥上藏匿处的字条」，属于独立的桥下传闻；戈尔代提到的旧桥就是这条支线，拿完只完成桥下传闻，不会直接开启主线。",
    en: "The bridge cache in the Shadow Quarters is a separate rumour; the old bridge Gordei mentions is that side rumour. Looting it only completes the bridge rumour and does not start the main quest.",
  },
  trigger: {
    mapId: "footfall-canteena",
    nodeId: "footfall-canteena-npc-88",
    map: { zh: "殉道之魂号", en: "Martyr's Endurance" },
    title: { zh: "戈尔代·斯卡托夫 · 建筑历史学家", en: "Gordei Skatov · Architectural Historian" },
    note: {
      zh: "在殉道之魂号酒馆找到戈尔代，听他讲《德维恩的设计》，选择“和我说说这些谜语都通往哪些地方吧”。他会给出旧桥与中庭灯塔两条传闻；这一步本身不会把主线写进任务日志，但会解锁中庭小神殿的《灯库的日志》。",
      en: "Find Gordei in the Martyr's Endurance tavern, hear him out about The Designs of Devin, and choose “Tell me where these riddles lead.” He gives the old-bridge and atrium-lighthouse rumours; this does not add the main quest to the journal, but it unlocks the Lantern Cache note in the atrium chapel.",
    },
  },
  steps: [
    {
      n: 1,
      role: "clue",
      mapId: "footfall-atrium",
      nodeId: "footfall-atrium-14594",
      map: { zh: "落脚港中庭", en: "Footfall Atrium" },
      title: { zh: "小神殿 · 灯库的日志", en: "Chapel · Note From the Lantern Cache" },
      note: {
        zh: "先在殉道之魂号找戈尔代，再到中庭小神殿取得《灯库的日志》。日志写着“小小的码头，大大的窗户”，拾取时会完成灯塔传闻，并把主线目标「在阿尔法罗霍码头的某扇窗边寻找藏匿处」写进任务日志。",
        en: "First see Gordei in the Martyr's Endurance, then take the Lantern Cache note in the atrium chapel. It says “Small Quay, large windows”; picking it up completes the lighthouse rumour and adds the main objective “Search for a cache by a window in the Alpha-Rho Docks” to the journal.",
      },
    },
    {
      n: 2,
      role: "clue",
      mapId: "footfall-docks",
      nodeId: "footfall-docks-20436",
      map: { zh: "落脚港阿尔法罗霍港口", en: "Footfall Alpha-Rho Docks" },
      title: { zh: "码头窗边 · 第一个词“实现”", en: "Dock Windows · First word: Realization" },
      note: {
        zh: "在码头窗边的藏匿处取得字条。字条给出关键词“实现”，并指向“桥下阴影中的隧道，巨型雕像影子中的桥”。",
        en: "Take the note from the cache by the dock windows. It gives the keyword “Realization” and points to “the tunnel in the bridge's shadow, the bridge in the giant statue's shadow”.",
      },
    },
    {
      n: 3,
      role: "clue",
      mapId: "footfall-slums",
      nodeId: "footfall-slums-12182",
      map: { zh: "落脚港阴影区", en: "Footfall Shadow Quarters" },
      title: { zh: "旧隧道 · 第二个词“设计”", en: "Old Tunnel · Second word: Design" },
      note: {
        zh: "在旧隧道中的藏匿处取得字条。字条给出第二个关键词“设计”，并指向“沉思者，创始人的雕像，小神殿”。",
        en: "Take the note from the cache in the old tunnel. It gives the second keyword “Design” and points to “the cogitator, the founder's statue, the small chapel”.",
      },
    },
    {
      n: 4,
      role: "final",
      mapId: "footfall-atrium",
      nodeId: "footfall-atrium-14446",
      map: { zh: "落脚港中庭", en: "Footfall Atrium" },
      title: { zh: "创始人雕像 · 最终储藏点", en: "Founder's Statue · Final Cache" },
      note: {
        zh: "在创始人雕像旁检查沉思者，启动机关，打开最终储藏点。取得「正义之怒披风」和「凝神熏香」后任务完成。",
        en: "Inspect the cogitator beside the founder's statue to trigger the mechanism and open the final cache. Loot the Cape of Righteous Fury and Focus Incense to finish the quest.",
      },
    },
  ],
};
