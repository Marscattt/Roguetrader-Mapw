// 《扎尔科夫 · 切断电源》：DLC3 第二章，打拒生花之前要在营地各处断电。
// 措辞取自本地汉化：「这些机器是便携式发电机，用来为营地提供电力的」
// 「切断门锁电源」，以及营地电塔（特斯拉电塔）的供电线路。
window.KORONUS_ZARKOV_CHAIN = {
  id: "zarkov-power",
  questId: "DLC3_DW_ZarkovChapter",
  title: { zh: "扎尔科夫 · 切断电源", en: "Zarkov · Cut the Power" },
  subtitle: { zh: "DLC3 第二章 · 牢笼营地 · 拒生花战前", en: "DLC3 Chapter 2 · Cage camp · before the Drover" },
  intro: {
    zh: "第二章在牢笼营地，拒生花那场硬仗之前要把营地的电力逐处掐掉。营地靠便携式发电机供电，汉化原文写「这些机器是便携式发电机，用来为营地提供电力的，其中一部分发电机已经弃置不用了」，电缆散在地上；防御靠一座特斯拉电塔，塔的供电与营地线路是同一条。",
    en: "Chapter 2 at the Cage camp: the camp's power has to be cut point by point before the Drover fight. Portable generators feed the camp; a tesla tower guards it on the same circuit.",
  },
  footnote: {
    zh: "营地图上能断的电力点只有两处：中央门桥的门锁线路，和营地北侧的特斯拉电塔。目标文本「切断电源」在汉化里三条同名，另有一条挂在别的地面行动上；如果你记得还有第三处（例如警报或无线电中继），告诉我名字，我按同样的方式补一步。",
    en: "Two cuttable power points exist in the camp scene: the central gate-bridge lock and the tesla tower to the north.",
  },
  trigger: {
    mapId: "remaining-f04ff0b0a479",
    nodeId: "remaining-f04ff0b0a479-zarkov-1",
    map: { zh: "牢笼", en: "Cage" },
    title: { zh: "营地门桥 · 切断门锁电源", en: "Camp gate bridge · Cut the lock's power" },
    note: {
      zh: "门桥在营地正中，两侧各一扇门板（场景物件 FT_GateBridge_Door）。门锁走营地线路，先从这里掐电。",
      en: "The gate bridge sits at the centre of the camp; its doors are FT_GateBridge_Door and run on the camp grid.",
    },
  },
  steps: [
    {
      n: 1,
      role: "step",
      mapId: "remaining-f04ff0b0a479",
      nodeId: "remaining-f04ff0b0a479-zarkov-1",
      map: { zh: "牢笼", en: "Cage" },
      title: { zh: "牢笼 · 切断门锁电源（营地门桥）", en: "Cage · Cut the lock's power (gate bridge)" },
      note: {
        zh: "营地中央的门桥门板，汉化里的操作名就是「切断门锁电源」。",
        en: "The gate-bridge doors at the centre of the camp.",
      },
    },
    {
      n: 2,
      role: "final",
      mapId: "remaining-f04ff0b0a479",
      nodeId: "remaining-f04ff0b0a479-zarkov-2",
      map: { zh: "牢笼", en: "Cage" },
      title: { zh: "牢笼 · 切断电源（特斯拉电塔）", en: "Cage · Cut the power (tesla tower)" },
      note: {
        zh: "营地北侧那座电塔，场景里分「通电」与「断电」两组镜头机位，各对应一次操作。塔的供电断了，营地这一侧的电网才算摘干净。",
        en: "The tesla tower to the north of the camp has separate powered and unpowered camera setups, one per operation.",
      },
    },
  ],
};
