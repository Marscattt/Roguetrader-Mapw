/* 街道前半段 → 仓库 / 仓库 → 下水道 / 下水道 → 仓库 的传送门补齐。由 tools/build_rykad_sewer_link.py 生成。 */
window.KORONUS_SEWER_LINK = {"entries":{"remaining-1ad46062ac82-before":[{"id":"remaining-1ad46062ac82-before-entrance-wh-up","type":"entrance","kind":"entrance","px":304.956,"py":752.53,"scene":"taintedstreets_mechanics.scenes","sourceName":"AreaExit_2Cultist_up","label":"AreaExit_2Cultist_up","targetMapId":"remaining-a557ff05fbe0","targetMapIds":["remaining-a557ff05fbe0"],"targetArea":"a557ff05fbe04fcba0e96a2c0d172e86","note":null,"mainLine":false}],"remaining-a557ff05fbe0":[{"id":"remaining-a557ff05fbe0-entrance-street-side","type":"entrance","kind":"entrance","px":552.839,"py":141.934,"scene":"taintedstreets_cultistshideout_mechanics.scenes","sourceName":"AreaExit_CultistsHideout_Side","label":"AreaExit_CultistsHideout_Side","targetMapId":"remaining-1ad46062ac82-before","targetMapIds":["remaining-1ad46062ac82-before"],"targetArea":"1ad46062ac824b96946c54844a04d55b","note":null,"mainLine":false},{"id":"remaining-a557ff05fbe0-entrance-sewer","type":"entrance","kind":"entrance","px":956.882,"py":311.192,"scene":"taintedstreets_cultistshideout_mechanics.scenes","sourceName":"AreaExit_CultistsHideout_FromLair","label":"AreaExit_CultistsHideout_FromLair","targetMapId":"remaining-7d0c258f4751","targetMapIds":["remaining-7d0c258f4751"],"targetArea":"7d0c258f475140f882b1ec2569c48f5a","note":null,"mainLine":false},{"id":"remaining-a557ff05fbe0-entrance-parade","type":"entrance","kind":"entrance","px":17.863,"py":472.757,"scene":"taintedstreets_cultistshideout_mechanics.scenes","sourceName":"AreaExit_CultistsHideout_Parade","label":"AreaExit_CultistsHideout_Parade","targetMapId":"remaining-2b8cacc05e1c2","targetMapIds":["remaining-2b8cacc05e1c2"],"targetArea":"2b8cacc05e1c44b2a233ca6724c5ca98","note":null,"mainLine":false}],"remaining-7d0c258f4751":[{"id":"remaining-7d0c258f4751-entrance-warehouse","type":"entrance","kind":"entrance","px":915.004,"py":881.92,"scene":"lair2_mechanics.scenes","sourceName":"AreaExit","label":"AreaExit","targetMapId":"remaining-a557ff05fbe0","targetMapIds":["remaining-a557ff05fbe0"],"targetArea":"a557ff05fbe04fcba0e96a2c0d172e86","note":null,"mainLine":false}]},"hideMaps":["remaining-a557ff05fbe0","remaining-7d0c258f4751"]};

(function () {
  var store = window.KORONUS_MAP_ENTRANCES;
  var link = window.KORONUS_SEWER_LINK;
  if (!store || !store.maps || !link) return;
  var hidden = window.KORONUS_STORY_TREE_HIDDEN_MAPS || [];
  window.KORONUS_STORY_TREE_HIDDEN_MAPS = hidden.concat(link.hideMaps || []);
  Object.keys(link.entries).forEach(function (mapId) {
    var list = store.maps[mapId] || [];
    var known = {};
    list.forEach(function (e) { known[e.id] = true; });
    link.entries[mapId].forEach(function (e) {
      if (!known[e.id]) list.push(e);
    });
    store.maps[mapId] = list;
  });
})();
