// 第四章「殉道之魂号」酒吧（footfall-canteena-ch4，CanteenaChordaConfrontation）。
// 该区域所有预设都加载 CanteenaChordaConfrontation_default 机械场景；静态敌人表
// （map-enemies.json）已收录托卡拉等 46 个单位。库尔达在场景中只有 NPC 记录，
// 敌意由剧情脚本切换，因此这里仅补库尔达一条 MiniBoss 记录，坐标用默认场景实测站位。
// 只补敌人与掉落，不再往详情里塞说明文字。
window.KORONUS_CH4_CANTEENA_CHORDA = {
  "mapId": "footfall-canteena-ch4",
  "enemies": [
    {
      "id": "footfall-canteena-ch4-enemy-chorda",
      "type": "enemy",
      "px": 502.891,
      "py": 900.608,
      "name": {
        "zh": "因森蒂娅·库尔达",
        "en": "Incendia Chorda"
      },
      "unitGuid": "11c14d66ebcc4cb7aa0e3cf538e93a40",
      "difficulty": "MiniBoss",
      "maxHP": 240,
      "spawnOnSceneInit": false,
      "scene": "canteenachordaconfrontation_default_mechanics.scenes",
      "pathId": null,
      "batch": null,
      "batchKind": null,
      "batchIndex": null,
      "group": null,
      "drops": [
        {
          "uuid": "8c304b20633145f39577a392201d2047",
          "name": {
            "zh": "自主攻击能量剑",
            "en": "Auto-Striking Power Sword"
          },
          "equipment": true,
          "blueprintType": "c00f723cccf2d314198c42a572c631fd, BlueprintItemWeapon"
        },
        {
          "uuid": "7db1e12a9ddd4eaf8c0ca0e5642f27cd",
          "name": {
            "zh": "【梅佐阿型】狱火手枪",
            "en": "[Mezoa-Pattern] Inferno Pistol"
          },
          "equipment": true,
          "blueprintType": "c00f723cccf2d314198c42a572c631fd, BlueprintItemWeapon"
        },
        {
          "uuid": "6eb0e0e680884528a14629dc8b94002b",
          "name": {
            "zh": "【太阳型】等离子手枪",
            "en": "[Sol-Pattern] Plasma Pistol"
          },
          "equipment": true,
          "blueprintType": "c00f723cccf2d314198c42a572c631fd, BlueprintItemWeapon"
        },
        {
          "uuid": "8d3d5170c8fb4f4387fd2f50d6341953",
          "name": {
            "zh": "决斗者制服",
            "en": "Duellist Uniform"
          },
          "equipment": true,
          "blueprintType": "579ddce9e6b6d8e44b05e0715cc66741, BlueprintItemArmor"
        },
        {
          "uuid": "351a6d1bcf32412c85340005a44db34b",
          "name": {
            "zh": "坚毅之靴",
            "en": "Stalwart Boots"
          },
          "equipment": true,
          "blueprintType": "ed54f6f482fd846419c0d7be48c8db92, BlueprintItemEquipmentFeet"
        },
        {
          "uuid": "d2c92acf8ecb4469af6d87175d465ce0",
          "name": {
            "zh": "凤凰宝石",
            "en": "Phoenix Gem"
          },
          "equipment": true,
          "blueprintType": "c5833a3cc6524c84ea8a97b09dff8b8f, BlueprintItemEquipmentNeck"
        },
        {
          "uuid": "21398b4250fe4d2fb8f0c0ecb9c9c182",
          "name": {
            "zh": "注射适配器",
            "en": "Injection Adapter"
          },
          "equipment": true,
          "blueprintType": "54663362c56fb114c9dc709407dcfc82, BlueprintItemEquipmentRing"
        },
        {
          "uuid": "df4a9e8eea7043e49c125c84ebd5e0d3",
          "name": {
            "zh": "政委斗篷",
            "en": "Commissar's Cloak"
          },
          "equipment": true,
          "blueprintType": "d2b20f73f4e701d4e9e34b8b67465048, BlueprintItemEquipmentShoulders"
        },
        {
          "uuid": "b75ea790316645d2adcbf29c67d6b9eb",
          "name": {
            "zh": "档案伺服头骨",
            "en": "Archivist Servo-Skull"
          },
          "equipment": true,
          "blueprintType": "fcf558235c4e3b747933f93af7617f7c, BlueprintItemEquipmentUsable"
        }
      ]
    }
  ]
};

(function () {
  var data = window.KORONUS_CH4_CANTEENA_CHORDA;
  if (!data || !data.mapId) return;
  var store = window.KORONUS_MAP_ENEMIES;
  if (!store || !store.maps) return;
  var list = store.maps[data.mapId] || [];
  var known = {};
  list.forEach(function (row) {
    if (row && row.id) known[row.id] = true;
    if (row && row.unitGuid) known[row.unitGuid] = true;
  });
  (data.enemies || []).forEach(function (row) {
    if (!row || !row.id) return;
    if (known[row.id] || (row.unitGuid && known[row.unitGuid])) return;
    list.push(row);
    known[row.id] = true;
    if (row.unitGuid) known[row.unitGuid] = true;
  });
  store.maps[data.mapId] = list;
})();
