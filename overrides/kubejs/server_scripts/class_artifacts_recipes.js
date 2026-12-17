// 《灰烬与奥术》v3.0 本命神器锻造链（多路线保底：新维度材料路线 + 纯主世界/下界材料路线）
// 所有升阶配方都必须从上一阶神器起手；新维度路线不消耗 Boss 强制进度，
// 纯原版材料路线保证即使尚未探索天境/彼岸也能升级到三阶。

const ASH_V3_ARTIFACT_CLASSES = [
  {
    id: 'vanguard',
    material: 'minecraft:iron_block',
    t1: 'vanguard_vowblade_t1',
    t2: 'vanguard_bulwark_greatsword_t2',
    t3: 'vanguard_sky_verdict_t3'
  },
  {
    id: 'arcanist',
    material: 'minecraft:lapis_block',
    t1: 'arcanist_starlight_staff_t1',
    t2: 'arcanist_astral_wand_t2',
    t3: 'arcanist_myriad_staff_t3'
  },
  {
    id: 'spellsword',
    material: 'minecraft:gold_block',
    t1: 'spellsword_gale_katana_t1',
    t2: 'spellsword_violet_tachi_t2',
    t3: 'spellsword_heaven_tachi_t3'
  },
  {
    id: 'paladin',
    material: 'minecraft:glowstone',
    t1: 'paladin_dawn_longsword_t1',
    t2: 'paladin_seraph_sword_t2',
    t3: 'paladin_daybreak_greatsword_t3'
  },
  {
    id: 'assassin',
    material: 'minecraft:amethyst_block',
    t1: 'assassin_nightdagger_t1',
    t2: 'assassin_ghost_twinblade_t2',
    t3: 'assassin_eternal_voidblade_t3'
  },
  {
    id: 'necromancer',
    material: 'minecraft:redstone_block',
    t1: 'necromancer_crimson_scimitar_t1',
    t2: 'necromancer_bloodreaper_scythe_t2',
    t3: 'necromancer_abyssal_scythe_t3'
  }
]

// 只迁移玩家投入。新阶的基础属性来自物品本身，不复制旧阶属性修饰符或能力缓存。
const ASH_V3_ARTIFACT_TAGS = [
  'level', 'levelprogress', 'levelable', 'Enchantments', 'RepairCost',
  'display', 'HideFlags', 'Unbreakable', 'Damage', 'affix_data',
  'irons_spellbooks:spell_container', 'irons_spellbooks:upgrade_data', 'ISB_Spells', 'ISBUpgrades'
]

function ashV3InheritArtifact(previousId) {
  return (grid, result) => {
    try {
      const previous = grid.find(previousId)
      if (!previous || previous.empty) return Item.empty
      const nbt = previous.nbt
      if (!nbt) return result

      const inherited = nbt.copy()
      const keys = inherited.getAllKeys().toArray()
      for (let i = 0; i < keys.length; i++) {
        if (ASH_V3_ARTIFACT_TAGS.indexOf(String(keys[i])) < 0) inherited.remove(keys[i])
      }
      if (inherited.isEmpty()) return result
      return result.withNBT(inherited)
    } catch (error) {
      // 合成预览出错时不提供产物，避免玩家取走空白新武器并损失原装备。
      console.warn('[Ash & Arcana] 已阻止神器升阶，读取强化数据失败。' + previousId + ' ' + error)
      return Item.empty
    }
  }
}

ServerEvents.recipes(event => {
  for (let i = 0; i < ASH_V3_ARTIFACT_CLASSES.length; i++) {
    let c = ASH_V3_ARTIFACT_CLASSES[i]
    let t1 = 'kubejs:' + c.t1
    let t2 = 'kubejs:' + c.t2
    let t3 = 'kubejs:' + c.t3

    // 一阶：三钻石 + 职业基础材料块 + 奥术锭（主世界第一纪元可获取）
    event.shaped(t1, [
      ' D ',
      'DCD',
      ' I '
    ], {
      D: 'minecraft:diamond',
      C: c.material,
      I: 'irons_spellbooks:arcane_ingot'
    }).id('ash_arcana:' + c.id + '_artifact_t1')

    // 二阶保底路线：纯下界合金锭 + 钻石块
    event.shaped(t2, [
      'NDN',
      'DCD',
      ' T '
    ], {
      N: 'minecraft:netherite_ingot',
      D: 'minecraft:diamond_block',
      C: c.material,
      T: t1
    }).modifyResult(ashV3InheritArtifact(t1)).id('ash_arcana:' + c.id + '_artifact_t2_fallback')

    // 二阶天境路线：紫晶石 + 下界合金锭（比保底路线更省钻石）
    event.shaped(t2, [
      ' A ',
      'NTC',
      ' N '
    ], {
      A: 'aether:zanite_gemstone',
      N: 'minecraft:netherite_ingot',
      T: t1,
      C: c.material
    }).modifyResult(ashV3InheritArtifact(t1)).id('ash_arcana:' + c.id + '_artifact_t2_aether')

    // 三阶保底路线：纯下界合金锭 + 钻石块
    event.shaped(t3, [
      'NDN',
      'DTD',
      'NCN'
    ], {
      N: 'minecraft:netherite_ingot',
      D: 'minecraft:diamond_block',
      C: c.material,
      T: t2
    }).modifyResult(ashV3InheritArtifact(t2)).id('ash_arcana:' + c.id + '_artifact_t3_fallback')

    // 三阶彼岸/灾变路线：强化回声碎片 + 虚空核心
    event.shaped(t3, [
      ' E ',
      'VTC',
      ' E '
    ], {
      E: 'deeperdarker:reinforced_echo_shard',
      V: 'cataclysm:void_core',
      T: t2,
      C: c.material
    }).modifyResult(ashV3InheritArtifact(t2)).id('ash_arcana:' + c.id + '_artifact_t3_abyss')
  }
})
