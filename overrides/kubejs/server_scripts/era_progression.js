// 《灰烬与奥术》三纪元阶段配方联动与剑魔互通保底配方

ServerEvents.recipes(event => {
  // =========================================================================
  // 1. 第一纪元突破信物：【初火讨伐徽记】(多路线讨伐，不卡单一稀有地形)
  // =========================================================================

  // 路线 A：暗夜巫妖 (灵魂之星 / 古代灵魂)
  event.shaped('2x kubejs:emblem_first_flame', [
    'GAG',
    'ASA',
    'GDG'
  ], {
    G: 'minecraft:gold_ingot',
    A: 'irons_spellbooks:arcane_ingot',
    S: 'bosses_of_mass_destruction:ancient_anima',
    D: 'minecraft:diamond'
  }).id('kubejs:era1_emblem_from_lich')

  // 路线 B：死者之王 / 极寒遗迹 (命匣碎片 或 永冻碎片)
  event.shaped('2x kubejs:emblem_first_flame', [
    'GAG',
    'ASA',
    'GDG'
  ], {
    G: 'minecraft:gold_ingot',
    A: 'irons_spellbooks:arcane_ingot',
    S: 'irons_spellbooks:dead_king_phylactery_shard',
    D: 'minecraft:diamond'
  }).id('kubejs:era1_emblem_from_dead_king')

  // 路线 C：Mowzie 荒野霸主纪念战利品共鸣（保留战利品不消耗！）
  event.shaped('2x kubejs:emblem_first_flame', [
    'GAG',
    'ATA',
    'GDG'
  ], {
    G: 'minecraft:gold_ingot',
    A: 'irons_spellbooks:arcane_ingot',
    T: 'mowziesmobs:wrought_helmet',
    D: 'minecraft:diamond'
  }).keepIngredient('mowziesmobs:wrought_helmet').id('kubejs:era1_emblem_from_wroughtnaut')

  event.shaped('2x kubejs:emblem_first_flame', [
    'GAG',
    'ATA',
    'GDG'
  ], {
    G: 'minecraft:gold_ingot',
    A: 'irons_spellbooks:arcane_ingot',
    T: 'mowziesmobs:ice_crystal',
    D: 'minecraft:diamond'
  }).keepIngredient('mowziesmobs:ice_crystal').id('kubejs:era1_emblem_from_frostmaw')

  event.shaped('2x kubejs:emblem_first_flame', [
    'GAG',
    'ATA',
    'GDG'
  ], {
    G: 'minecraft:gold_ingot',
    A: 'irons_spellbooks:arcane_ingot',
    T: 'mowziesmobs:sol_visage',
    D: 'minecraft:diamond'
  }).keepIngredient('mowziesmobs:sol_visage').id('kubejs:era1_emblem_from_umvuthi')

  // =========================================================================
  // 2. 第一纪元 -> 第二纪元工作台阶段锁（防止首日跳过前中期养成）
  // =========================================================================

  // 第四章主世界过渡配方：炼金锅（原版配方需下界灰烬源质，补一条奥术锭替代配方让第四章顺滑过渡；原配方保留）
  event.shaped('irons_spellbooks:alchemist_cauldron', [
    'I I',
    'ICI',
    'EAE'
  ], {
    I: 'minecraft:iron_ingot',
    C: 'minecraft:cauldron',
    E: 'irons_spellbooks:arcane_essence',
    A: 'irons_spellbooks:arcane_ingot'
  }).id('kubejs:overworld_alchemist_cauldron')

  // 奥术铁砧：需要初火讨伐徽记解锁武器法术注魔与法球强化
  event.remove({ output: 'irons_spellbooks:arcane_anvil' })
  event.shaped('irons_spellbooks:arcane_anvil', [
    'MAM',
    'EFE',
    'DDD'
  ], {
    M: 'minecraft:amethyst_block',
    A: 'kubejs:emblem_first_flame',
    E: 'irons_spellbooks:arcane_ingot',
    F: 'minecraft:anvil',
    D: 'minecraft:polished_deepslate'
  }).id('kubejs:gated_arcane_anvil')

  // 神化高阶重铸台：保留简易重铸台在第一纪元自由使用，史诗重铸台需初火讨伐徽记
  event.remove({ output: 'apotheosis:reforging_table' })
  event.shaped('apotheosis:reforging_table', [
    'NIN',
    'EFE',
    'BBB'
  ], {
    N: 'minecraft:netherite_ingot',
    I: 'kubejs:emblem_first_flame',
    E: 'apotheosis:epic_material',
    F: 'apotheosis:simple_reforging_table',
    B: 'minecraft:nether_bricks'
  }).id('kubejs:gated_reforging_table')

  // =========================================================================
  // 3. 第二纪元突破信物：【深渊炼狱徽记】(灾变/毁灭Boss 多路线熔铸)
  // =========================================================================

  event.shaped('2x kubejs:emblem_abyssal_lord', [
    'CFC',
    'ABA',
    'CNC'
  ], {
    C: 'irons_spellbooks:cinder_essence',
    F: 'kubejs:emblem_first_flame',
    A: 'irons_spellbooks:arcane_ingot',
    B: 'cataclysm:burning_ashes',
    N: 'minecraft:netherite_scrap'
  }).id('kubejs:era2_emblem_from_ignis')

  event.shaped('2x kubejs:emblem_abyssal_lord', [
    'CFC',
    'ABA',
    'CNC'
  ], {
    C: 'irons_spellbooks:cinder_essence',
    F: 'kubejs:emblem_first_flame',
    A: 'irons_spellbooks:arcane_ingot',
    B: 'cataclysm:monstrous_horn',
    N: 'minecraft:netherite_scrap'
  }).keepIngredient('cataclysm:monstrous_horn').id('kubejs:era2_emblem_from_monstrosity')

  event.shaped('2x kubejs:emblem_abyssal_lord', [
    'CFC',
    'ABA',
    'CNC'
  ], {
    C: 'irons_spellbooks:cinder_essence',
    F: 'kubejs:emblem_first_flame',
    A: 'irons_spellbooks:arcane_ingot',
    B: 'bosses_of_mass_destruction:blazing_eye',
    N: 'minecraft:netherite_scrap'
  }).id('kubejs:era2_emblem_from_gauntlet')

  event.shaped('2x kubejs:emblem_abyssal_lord', [
    'CFC',
    'ABA',
    'CNC'
  ], {
    C: 'irons_spellbooks:cinder_essence',
    F: 'kubejs:emblem_first_flame',
    A: 'irons_spellbooks:arcane_ingot',
    B: 'bosses_of_mass_destruction:void_thorn',
    N: 'minecraft:netherite_scrap'
  }).id('kubejs:era2_emblem_from_void_blossom')

  // =========================================================================
  // 4. 第二纪元 -> 第三纪元终局工作台与剑魔互通保底配方
  // =========================================================================

  // 神化终极词条强化台：仅需 1 枚深渊炼狱徽记（一次熔铸产出 2 枚，另一枚留给诸神黄昏桂冠，避免被迫重刷整条第二纪元链）
  event.remove({ output: 'apotheosis:augmenting_table' })
  event.shaped('apotheosis:augmenting_table', [
    'MPM',
    ' A ',
    'ESE'
  ], {
    M: 'apotheosis:mythic_material',
    P: 'minecraft:nether_star',
    A: 'minecraft:enchanting_table',
    E: 'minecraft:end_stone_bricks',
    S: 'kubejs:emblem_abyssal_lord'
  }).id('kubejs:gated_augmenting_table')

  // 剑魔互通保底 1：符文石板 (Simply Swords 符文武器锻造核心，免去纯看脸开箱坐牢)
  event.shaped('simplyswords:runic_tablet', [
    'DGD',
    'AFA',
    'DGD'
  ], {
    D: 'minecraft:deepslate_tiles',
    G: 'apotheosis:gem_dust',
    A: 'irons_spellbooks:arcane_ingot',
    F: 'kubejs:emblem_first_flame'
  }).id('kubejs:craftable_runic_tablet')

  // 剑魔互通保底 2：空白符文 (Iron's Spells 学派符文基底)
  event.shaped('irons_spellbooks:blank_rune', [
    'SPS',
    'EGE',
    'SPS'
  ], {
    S: 'minecraft:polished_deepslate',
    P: 'minecraft:amethyst_shard',
    E: 'irons_spellbooks:arcane_essence',
    G: 'apotheosis:gem_dust'
  }).id('kubejs:craftable_blank_rune')

  // 剑魔互通保底 3：空白升级法球 (第二纪元高阶法术强化)
  event.shaped('irons_spellbooks:upgrade_orb', [
    'CEC',
    'EAE',
    'CEC'
  ], {
    C: 'irons_spellbooks:cinder_essence',
    E: 'irons_spellbooks:arcane_ingot',
    A: 'kubejs:emblem_abyssal_lord'
  }).id('kubejs:craftable_upgrade_orb')

  // 剑魔互通保底 4：钻石武器直通符文神兵（原版需下界合金武器，与第四章阶段错位；原配方保留）
  const RUNIC_WEAPON_TYPES = [
    'chakram', 'claymore', 'cutlass', 'glaive', 'greataxe', 'greathammer', 'halberd', 'katana',
    'longsword', 'rapier', 'sai', 'scythe', 'spear', 'twinblade', 'warglaive'
  ]
  RUNIC_WEAPON_TYPES.forEach(weaponType => {
    event.smithing(
      `simplyswords:runic_${weaponType}`,
      'simplyswords:runic_tablet',
      `simplyswords:diamond_${weaponType}`,
      'irons_spellbooks:arcane_ingot'
    ).id(`kubejs:runic_${weaponType}_from_diamond`)
  })

  // 剑魔互通保底 5：炽金锭熔铸（原版仅受火者宝库产出 1 枚，不够终局桂冠使用）
  event.shapeless('irons_spellbooks:pyrium_ingot', [
    '4x irons_spellbooks:cinder_essence',
    '2x irons_spellbooks:arcane_ingot',
    'minecraft:netherite_ingot'
  ]).id('kubejs:craftable_pyrium_ingot')
  // 炽金锭可高炉还原为 5 块远古残骸，开放熔铸后会形成下界合金无限刷取循环，故移除
  event.remove({ id: 'irons_spellbooks:ancient_debris_from_pyrium' })

  // 第三纪元终局荣耀合成：诸神黄昏桂冠
  event.shaped('kubejs:crown_of_cataclysm', [
    'IWC',
    'PLP',
    'AOB'
  ], {
    I: 'cataclysm:ignitium_ingot',
    W: 'cataclysm:witherite_ingot',
    C: 'cataclysm:cursium_ingot',
    P: 'irons_spellbooks:pyrium_ingot',
    L: 'kubejs:emblem_abyssal_lord',
    A: 'cataclysm:ancient_metal_ingot',
    O: 'bosses_of_mass_destruction:obsidian_heart',
    // 末影合金锭在灾变 3.31 中无任何获取途径，改用末地废弃堡垒产出的虚空核心
    B: 'cataclysm:void_core'
  }).id('kubejs:endgame_crown_of_cataclysm')
})
