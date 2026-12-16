// 《灰烬与奥术》v3.0 六大职业三阶本命神器（18 件）
// 物品本体使用剑类构建器，Epic Fight 的动作类型由 data/kubejs/capabilities/weapons/ 的数据包映射决定。
const ASH_V3_ARTIFACTS = [
  { id: 'vanguard_vowblade_t1', damage: 4, speed: -2.6 },
  { id: 'vanguard_bulwark_greatsword_t2', damage: 7, speed: -2.6 },
  { id: 'vanguard_sky_verdict_t3', damage: 11, speed: -2.6 },

  { id: 'arcanist_starlight_staff_t1', damage: 1, speed: -2.2 },
  { id: 'arcanist_astral_wand_t2', damage: 3, speed: -2.2 },
  { id: 'arcanist_myriad_staff_t3', damage: 5, speed: -2.2 },

  { id: 'spellsword_gale_katana_t1', damage: 3, speed: -1.8 },
  { id: 'spellsword_violet_tachi_t2', damage: 6, speed: -1.9 },
  { id: 'spellsword_heaven_tachi_t3', damage: 9, speed: -2.0 },

  { id: 'paladin_dawn_longsword_t1', damage: 3, speed: -2.3 },
  { id: 'paladin_seraph_sword_t2', damage: 6, speed: -2.4 },
  { id: 'paladin_daybreak_greatsword_t3', damage: 10, speed: -2.4 },

  { id: 'assassin_nightdagger_t1', damage: 1, speed: -1.0 },
  { id: 'assassin_ghost_twinblade_t2', damage: 3, speed: -1.1 },
  { id: 'assassin_eternal_voidblade_t3', damage: 5, speed: -1.2 },

  { id: 'necromancer_crimson_scimitar_t1', damage: 3, speed: -2.2 },
  { id: 'necromancer_bloodreaper_scythe_t2', damage: 6, speed: -2.6 },
  { id: 'necromancer_abyssal_scythe_t3', damage: 9, speed: -2.8 }
]

StartupEvents.registry('item', event => {
  for (let i = 0; i < ASH_V3_ARTIFACTS.length; i++) {
    let artifact = ASH_V3_ARTIFACTS[i]
    event.create(artifact.id, 'sword')
      .tier('netherite')
      .attackDamageBaseline(artifact.damage)
      .speedBaseline(artifact.speed)
      .rarity('epic')
      .glow(true)
      .maxStackSize(1)
  }
})
