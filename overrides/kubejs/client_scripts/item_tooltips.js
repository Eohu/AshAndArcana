// 《灰烬与奥术》v2.0 客户端物品悬浮提示说明
ItemEvents.tooltip(event => {
  event.add('kubejs:awakening_sigil', [
    Text.gold('✦ 【一次性消耗品 · 剑魔角色觉醒】 ✦'),
    Text.white('仅限首次觉醒，右键开启选角界面。已觉醒请使用转职圣球。'),
    Text.gray('• 在弹窗中自由翻页预览 6 大角色的能力、属性与初始装备数据'),
    Text.gray('• 点击确认选择后，永久激活角色能力并自动穿戴全套初始武装！'),
    Text.darkGray('（若未觉醒前不慎遗失，重新登录或重生将自动补发一枚）')
  ])

  event.add('kubejs:mystery_scroll_pouch', [
    Text.aqua('✦ 【法术盲盒 · 神秘卷轴袋】 ✦'),
    Text.white('手持右键开启：消耗 1 个袋子，随机获得 3 张各学派法术卷轴'),
    Text.gray('• 开出的卷轴可直接右键一次性施放，或在【法术抄写台】中永久镶入法术书！')
  ])

  event.add('kubejs:adventurer_coin', [
    Text.yellow('【晨星冒险者公会货币】'),
    Text.gray('完成 FTB 任务与讨伐各纪元强敌即可获得。'),
    Text.aqua('按 [G] 打开任务书 →【晨星公会商店】可无限次兑换稀有卷轴、墨水、重铸材料与转职圣球！')
  ])

  event.add('origins:orb_of_origin', [
    Text.lightPurple('【转职圣球 · 重新选择角色】'),
    Text.gray('手持右键使用可重新弹出角色选择窗口，切换你的剑魔职业属性与主动技能。'),
    Text.darkGray('（注：二次转职仅切换角色能力，不会重复发放开局初始武器与护甲）')
  ])

  event.add('kubejs:emblem_first_flame', [
    Text.gold('【第一纪元突破信物】'),
    Text.gray('由主世界荒野强敌（钢铁守护者/霜冻巨兽/太阳鸟/暗夜巫妖/死者之王）'),
    Text.gray('的讨伐战利品与奥术锭共鸣锻造而成。'),
    Text.yellow('用于奥术铁砧、高阶重铸台与符文石板。请另留 1 枚合成深渊炼狱徽记。')
  ])

  event.add('kubejs:emblem_abyssal_lord', [
    Text.lightPurple('【第二纪元突破信物】'),
    Text.gray('由炼狱与深渊霸主（焰魔/下界合金巨兽/下界铁掌/虚空之花）'),
    Text.gray('的讨伐战利品与初火徽记熔铸而成。'),
    Text.yellow('优先给终极强化台与诸神黄昏桂冠各留 1 枚。空白升级法球另有秘银锭配方。')
  ])

  event.add('kubejs:crown_of_cataclysm', [
    Text.gold('✦ 【诸神黄昏 · 登神毕业圣物】 ✦'),
    Text.white('手持右键：一键开启 / 关闭「登神态」（不消耗本体，开启后放背包或副手即可常驻）'),
    Text.yellow('• 创造级自由飞行：跨维度自由翱翔'),
    Text.aqua('• 真·全伤害无敌：免疫一切物理、法术、穿甲真伤、深渊灼烧，并清除常见负面状态'),
    Text.red('• 近战攻击 +999｜法术强度 +1000%｜最大法力 +9999'),
    Text.red('• 冷却缩减属性 +0.8，受软上限影响。无其他加成时普通法术冷却约缩短 68.75%。'),
    Text.darkGray('（移出背包或再次右键即可平稳关闭，半空关闭自动附赠缓降防摔）')
  ])

  event.add('irons_spellbooks:arcane_anvil', [
    Text.gold('阶段要求：第一纪元突破（需【初火讨伐徽记】合成）')
  ])

  event.add('apotheosis:reforging_table', [
    Text.gold('阶段要求：第一纪元突破（前期词条重铸请先使用【简易重铸台】）')
  ])

  event.add('apotheosis:augmenting_table', [
    Text.lightPurple('阶段要求：第二纪元突破（需【深渊炼狱徽记】合成）')
  ])
})
