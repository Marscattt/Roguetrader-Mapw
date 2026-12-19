/*
 * 海战点位的跨星系后续标记。
 *
 * 键与 KORONUS_SPACE_COMBATS.battles 一致：`<systemId>|<nodeId>`。
 * 这里只放“同一个剧情船下一次出现在哪”，以及它收购情报的燃烧世界清单。
 * 地图和详情面板会读它生成可跳转的标记与条目。
 */
window.KORONUS_SPACE_BATTLE_LINKS = {
  "langrenn-s-belt-hold|node-877567b7d2ab": {
    nextSystemId: "latotian-s-passage-khraveruins",
    nextSystemName: { zh: "拉托什通道", en: "Latotian's Passage" },
    nextNodeId: "node-877567b7d2ab",
    nextNodeName: { zh: "海盗", en: "Pirates" },
    label: { zh: "下次出现：拉托什通道", en: "Next: Latotian's Passage" },
    chapter: { zh: "第四章", en: "Chapter 4" },
    note: {
      zh: "第一场空战后不会立刻更新；按源码流程，再完成两次亚空间跳跃，参谋才会提示下一站。",
      en: "The quest does not advance immediately after the first battle. In the authored flow, two warp jumps trigger the next destination."
    }
  },
  "latotian-s-passage-khraveruins|node-877567b7d2ab": {
    nextSystemId: "silence-of-mer-segrit-sys25",
    nextSystemName: { zh: "梅赛格里特之默", en: "Silence of Mer-Segrit" },
    nextNodeId: "node-877567b7d2ab",
    nextNodeName: { zh: "海盗", en: "Pirates" },
    label: { zh: "下次出现：梅赛格里特之默", en: "Next: Silence of Mer-Segrit" },
    chapter: { zh: "第四章", en: "Chapter 4" },
    note: {
      zh: "第二场空战后同样要再跳两次亚空间，才会收到最终阶段的提示。",
      en: "After the second battle, another two warp jumps trigger the final destination."
    }
  },
  "palatium-stellos-drukhari2-deadlygardens|node-a4f84fe96f02": {
    nextSystemId: "sotto-s-tomb-explorationsystem1",
    nextSystemName: { zh: "索托之墓", en: "Sotto's Tomb" },
    label: { zh: "下次出现：索托之墓", en: "Next: Sotto's Tomb" },
    chapter: { zh: "第四章", en: "Chapter 4" },
    note: {
      zh: "源码判定：若在帕拉蒂姆把 4 份燃烧世界情报一次交完，索托之墓的船不会被刷出；至少留 1 份再过去。",
      en: "Source check: if you hand in all 4 burning-world intel reports at Palatium in one visit, the ship will not spawn in Sotto's Tomb. Keep at least one for the next stop."
    },
    burningWorlds: [
      {
        systemId: "aviorus-vs-startsystem",
        nodeId: "node-1accd1124fe5",
        systemName: { zh: "艾维罗斯", en: "Aviorus" },
        planetName: { zh: "燃烧世界", en: "Burning World" }
      },
      {
        systemId: "orsellio-prophecy",
        nodeId: "node-f7f699fe2033",
        systemName: { zh: "奥赛罗预言", en: "Orsellio Prophecy" },
        planetName: { zh: "燃烧世界", en: "Burning World" }
      },
      {
        systemId: "trinnitos",
        nodeId: "node-4e648b7519f9",
        systemName: { zh: "崔尼多斯", en: "Trinnitos" },
        planetName: { zh: "燃烧世界", en: "Burning World" }
      },
      {
        systemId: "pelium-solitas-sys33",
        nodeId: "node-b7db3569c754",
        systemName: { zh: "培利亚·索利塔斯", en: "Pelium Solitas" },
        planetName: { zh: "燃烧世界", en: "Burning World" }
      }
    ]
  }
};
