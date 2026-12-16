// 《灰烬与奥术 (Ash & Arcana)》v2.0 自定义道具、公会货币与纪元徽记注册
StartupEvents.registry('item', event => {
  // 一次性角色选择弹窗触发道具（手持右键使用后消耗消失，弹出六大角色能力与初始装备选择窗口）
  event.create('awakening_sigil')
    .rarity('epic')
    .maxStackSize(1)
    .glow(true)

  // 神秘卷轴袋（手持右键消耗 1 个，调用铁之咒语战利品表随机开出 3 张真实可用法术卷轴）
  event.create('mystery_scroll_pouch')
    .rarity('rare')
    .maxStackSize(16)
    .glow(true)

  // FTB Quests 晨星公会商店通用货币
  event.create('adventurer_coin')
    .rarity('uncommon')
    .maxStackSize(64)

  // 三纪元阶段突破徽记与终局荣耀圣物
  event.create('emblem_first_flame')
    .rarity('epic')
    .maxStackSize(16)
    .glow(true)

  event.create('emblem_abyssal_lord')
    .rarity('epic')
    .maxStackSize(16)
    .glow(true)

  event.create('crown_of_cataclysm')
    .rarity('epic')
    .maxStackSize(1)
    .glow(true)
})
