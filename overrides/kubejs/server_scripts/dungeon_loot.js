// 《灰烬与奥术》地牢与遗迹战利品箱剑魔生态补充（LootJS 2.13 for 1.20.1）

LootJS.modifiers(event => {
  // 所有战利品箱额外概率产出奥术源质、法术墨水、宝石粉、神秘卷轴袋与晨星金币
  event.addLootTypeModifier(LootType.CHEST)
    .randomChance(0.28)
    .addLoot('2x irons_spellbooks:arcane_essence')

  event.addLootTypeModifier(LootType.CHEST)
    .randomChance(0.16)
    .addLoot('irons_spellbooks:common_ink')

  event.addLootTypeModifier(LootType.CHEST)
    .randomChance(0.10)
    .addLoot('kubejs:mystery_scroll_pouch')

  event.addLootTypeModifier(LootType.CHEST)
    .randomChance(0.12)
    .addLoot('apotheosis:gem_dust')

  event.addLootTypeModifier(LootType.CHEST)
    .randomChance(0.22)
    .addLoot('kubejs:adventurer_coin')

  // 要塞、下界堡垒、猪灵堡垒与灾变遗迹等高阶结构箱子：稀有墨水与符文石板
  // 注意：LootJS 2.13 的方法名为 addLootTableModifier（旧写法 addTableModifier 不存在，会导致整段不生效）
  // 限定箱表。原版下界要塞叫 nether_bridge，Structory 的要塞塔顶箱未放在 chests 目录下。
  const highTierChests = /^(?:minecraft:chests\/(?:stronghold_.*|nether_bridge|bastion_.*)|(?:betterstrongholds|betterfortresses|cataclysm):chests\/.*|magistuarmory:chests\/stronghold_corridor|structory_towers:top\/fortress_top)$/
  event.addLootTableModifier(highTierChests)
    .randomChance(0.18)
    .addLoot('irons_spellbooks:rare_ink')

  event.addLootTableModifier(highTierChests)
    .randomChance(0.12)
    .addLoot('simplyswords:runic_tablet')
})
