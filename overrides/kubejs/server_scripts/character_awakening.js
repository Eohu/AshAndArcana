// 《灰烬与奥术》v2.0 角色觉醒圣印（一次性消耗弹窗触发）、自动穿戴初始武装与专属技能特效逻辑

const CLASS_DATA = {
  vanguard: {
    title: '【誓约重骑 · 圣铠大剑士】',
    armor: {
      head: 'minecraft:chainmail_helmet',
      chest: 'minecraft:chainmail_chestplate',
      legs: 'minecraft:chainmail_leggings',
      feet: 'minecraft:chainmail_boots',
      offhand: 'minecraft:shield'
    },
    items: [
      'simplyswords:iron_claymore',
      '4x minecraft:golden_apple',
      '12x minecraft:cooked_beef'
    ]
  },
  arcanist: {
    title: '【星辉学者 · 万法咏唱师】',
    armor: {
      head: 'irons_spellbooks:wandering_magician_helmet',
      chest: 'irons_spellbooks:wandering_magician_chestplate',
      legs: 'irons_spellbooks:wandering_magician_leggings',
      feet: 'irons_spellbooks:wandering_magician_boots'
    },
    items: [
      'irons_spellbooks:graybeard_staff',
      'irons_spellbooks:copper_spell_book',
      'irons_spellbooks:inscription_table',
      '3x irons_spellbooks:scroll_pouch',
      '8x irons_spellbooks:arcane_essence',
      '4x irons_spellbooks:casters_tea',
      '8x minecraft:bread'
    ]
  },
  spellsword: {
    title: '【雷鸣剑圣 · 疾风魔剑客】',
    armor: {
      chest: 'irons_spellbooks:wandering_magician_chestplate',
      legs: 'minecraft:chainmail_leggings',
      feet: 'irons_spellbooks:wandering_magician_boots'
    },
    items: [
      'simplyswords:iron_katana',
      'irons_spellbooks:copper_spell_book',
      'irons_spellbooks:inscription_table',
      '2x irons_spellbooks:scroll_pouch',
      '2x irons_spellbooks:evasion_elixir',
      '2x irons_spellbooks:lightning_bottle',
      '8x minecraft:cooked_beef'
    ]
  },
  paladin: {
    title: '【圣殿行者 · 曙光圣骑士】',
    armor: {
      chest: 'minecraft:iron_chestplate',
      legs: 'minecraft:chainmail_leggings',
      feet: 'minecraft:iron_boots',
      offhand: 'minecraft:shield'
    },
    items: [
      'simplyswords:iron_longsword',
      'irons_spellbooks:copper_spell_book',
      'irons_spellbooks:inscription_table',
      '2x irons_spellbooks:scroll_pouch',
      '2x irons_spellbooks:greater_healing_potion',
      '2x irons_spellbooks:oakskin_elixir',
      '8x minecraft:cooked_beef'
    ]
  },
  assassin: {
    title: '【暗影刺客 · 夜刃双持客】',
    armor: {
      head: 'minecraft:leather_helmet',
      chest: 'minecraft:leather_chestplate',
      legs: 'minecraft:chainmail_leggings',
      feet: 'minecraft:leather_boots',
      offhand: 'simplyswords:iron_sai'
    },
    items: [
      'simplyswords:iron_sai',
      '2x irons_spellbooks:invisibility_elixir',
      '2x irons_spellbooks:evasion_elixir',
      '12x minecraft:cooked_beef'
    ]
  },
  necromancer: {
    title: '【猩红死灵师 · 鲜血唤灵者】',
    armor: {
      head: 'irons_spellbooks:wandering_magician_helmet',
      chest: 'irons_spellbooks:wandering_magician_chestplate',
      legs: 'minecraft:chainmail_leggings',
      feet: 'irons_spellbooks:wandering_magician_boots'
    },
    items: [
      'simplyswords:iron_cutlass',
      'irons_spellbooks:copper_spell_book',
      'irons_spellbooks:inscription_table',
      '3x irons_spellbooks:scroll_pouch',
      '4x irons_spellbooks:blood_vial',
      '2x irons_spellbooks:casters_tea',
      '8x minecraft:cooked_beef'
    ]
  }
}

// 各流派首次觉醒时自动习得的史诗战斗基础技能（史诗战斗默认不带任何闪避技能，否则教程里的 [左 Alt] 翻滚按了没反应）
// 重甲/施法流派用翻滚，高机动流派用滑步；全员自带格挡
const STARTER_COMBAT_SKILLS = {
  vanguard: { dodge: 'epicfight:roll', guard: 'epicfight:guard' },
  arcanist: { dodge: 'epicfight:roll', guard: 'epicfight:guard' },
  spellsword: { dodge: 'epicfight:step', guard: 'epicfight:guard' },
  paladin: { dodge: 'epicfight:roll', guard: 'epicfight:guard' },
  assassin: { dodge: 'epicfight:step', guard: 'epicfight:guard' },
  necromancer: { dodge: 'epicfight:roll', guard: 'epicfight:guard' }
}

// 各纪元 Boss 击杀保底掉落的【晨星金币】数量（反复讨伐可持续获取，支撑公会商店长期经济循环）
const BOSS_COIN_REWARDS = {
  // 第一纪元：荒野霸主
  'mowziesmobs:ferrous_wroughtnaut': 3,
  'mowziesmobs:frostmaw': 3,
  'mowziesmobs:umvuthi': 3,
  'bosses_of_mass_destruction:lich': 4,
  'irons_spellbooks:dead_king': 4,
  // 第二纪元：炼狱与深渊霸主
  'bosses_of_mass_destruction:gauntlet': 5,
  'bosses_of_mass_destruction:void_blossom': 5,
  'minecraft:wither': 5,
  'irons_spellbooks:fire_boss': 6,
  'cataclysm:netherite_monstrosity': 6,
  'cataclysm:ignis': 6,
  // 第三纪元：终局灾变诸神
  'minecraft:ender_dragon': 8,
  'cataclysm:ender_guardian': 8,
  'bosses_of_mass_destruction:obsidilith': 8,
  'cataclysm:the_harbinger': 8,
  'cataclysm:ancient_remnant': 8,
  'cataclysm:the_leviathan': 8,
  'cataclysm:maledictus': 8
}

// 【诸神黄昏桂冠】登神态常驻属性加成（通过 AttributeFix 突破原版上限，近战与全学派法术同步拉满）
const CROWN_GOD_ATTRIBUTES = [
  { attr: 'minecraft:generic.attack_damage', key: 'ash_crown_atk', val: 999.0, op: 'addition' },
  { attr: 'irons_spellbooks:spell_power', key: 'ash_crown_sp', val: 10.0, op: 'multiply_base' },
  { attr: 'irons_spellbooks:max_mana', key: 'ash_crown_mana', val: 9999.0, op: 'addition' },
  { attr: 'irons_spellbooks:mana_regen', key: 'ash_crown_mregen', val: 5.0, op: 'multiply_base' },
  { attr: 'irons_spellbooks:cooldown_reduction', key: 'ash_crown_cdr', val: 0.8, op: 'addition' },
  { attr: 'irons_spellbooks:cast_time_reduction', key: 'ash_crown_cast', val: 0.5, op: 'addition' }
]

const CROWN_DEBUFFS = [
  'minecraft:poison',
  'minecraft:wither',
  'minecraft:weakness',
  'minecraft:slowness',
  'minecraft:blindness',
  'minecraft:darkness',
  'minecraft:mining_fatigue',
  'minecraft:hunger',
  'minecraft:levitation',
  'minecraft:nausea',
  'minecraft:unluck',
  'minecraft:bad_omen'
]

// 主背包 / 主手 / 副手是否持有指定物品（KubeJS 的 inventory 不包含副手）
function hasItemInInventoryOrHand(player, itemId) {
  return player.inventory.count(itemId) > 0 || player.isHoldingInAnyHand(itemId)
}

function applyCrownAttributes(player) {
  for (let i = 0; i < CROWN_GOD_ATTRIBUTES.length; i++) {
    let entry = CROWN_GOD_ATTRIBUTES[i]
    player.modifyAttribute(entry.attr, entry.key, entry.val, entry.op)
  }
}

function applyCrownGodMode(player) {
  player.persistentData.putBoolean('ash_crown_godmode', true)
  player.tags.add('ash_crown_godmode')
  applyCrownAttributes(player)

  if (!player.isCreative() && !player.isSpectator()) {
    player.abilities.mayfly = true
    player.onUpdateAbilities()
  }
}

function revokeCrownGodMode(player, server, withSlowFall) {
  player.persistentData.putBoolean('ash_crown_godmode', false)
  player.tags.remove('ash_crown_godmode')

  for (let i = 0; i < CROWN_GOD_ATTRIBUTES.length; i++) {
    let entry = CROWN_GOD_ATTRIBUTES[i]
    player.removeAttribute(entry.attr, entry.key)
  }

  if (!player.isCreative() && !player.isSpectator()) {
    if (withSlowFall && !player.onGround()) {
      server.runCommandSilent(`effect give ${player.username} minecraft:slow_falling 8 0 true`)
    }
    player.abilities.mayfly = false
    player.abilities.flying = false
    player.onUpdateAbilities()
  }
}

// 通用圣印防丢失兜底：未选角色且主背包/副手缺失圣印时自动补发 1 枚，避免丢弃/死亡遗失后卡住觉醒
function ensureAwakeningSigilIfMissing(server, player) {
  const pData = player.persistentData
  if (pData.getBoolean('ash_arcana_class_chosen')) return

  if (pData.getBoolean('ash_arcana_opening_popup')) {
    pData.putBoolean('ash_arcana_opening_popup', false)
    server.runCommandSilent(`origin set ${player.username} origins:origin ash_arcana:unawakened`)
    if (!hasItemInInventoryOrHand(player, 'kubejs:awakening_sigil')) {
      player.give('kubejs:awakening_sigil')
    }
    player.tell(Text.yellow('✦ 检测到上次选角尚未确认，已为你返还【宿命觉醒圣印】。'))
    return
  }

  if (!hasItemInInventoryOrHand(player, 'kubejs:awakening_sigil')) {
    player.give('kubejs:awakening_sigil')
    player.tell(Text.yellow('✦ 检测到你尚未完成角色觉醒且背包/副手缺少【宿命觉醒圣印】，已自动为你补发一枚。'))
  }
}

// 0. 开服时开启史诗战斗「死亡保留技能」，魂系 Boss 战死一次不至于清空已学技能
ServerEvents.loaded(event => {
  event.server.runCommandSilent('gamerule keepSkills true')
})

// 1. 首次进服：绝不自动弹窗！仅发放一次性消耗品【宿命觉醒圣印】与口粮
PlayerEvents.loggedIn(event => {
  const player = event.player
  const pData = player.persistentData

  if (!pData.getBoolean('ash_arcana_init_v2')) {
    pData.putBoolean('ash_arcana_init_v2', true)
    player.give('kubejs:awakening_sigil')
    player.give('8x minecraft:bread')

    player.tell(Text.gold('=================================================='))
    player.tell(Text.gold('  ✦ 欢迎来到《灰烬与奥术：剑魔纪元》v2.0 ✦'))
    player.tell(
      Text.white('  1. 手持快捷栏中的 ')
        .append(Text.lightPurple('【宿命觉醒圣印】'))
        .append(Text.white(' 右键使用（一次性消耗品），即可开启 '))
        .append(Text.yellow('角色选择弹窗'))
        .append(Text.white(' 预览六大职业能力与初始装备数据！'))
    )
    player.tell(
      Text.white('  2. 按 ')
        .append(Text.yellow('[G]'))
        .append(Text.white(' 或点击背包左上角书本打开 '))
        .append(Text.gold('FTB 任务书与晨星公会商店'))
        .append(Text.white('。'))
    )
    player.tell(
      Text.white('  3. 按 ')
        .append(Text.yellow('[R]'))
        .append(Text.white(' 切换战斗模式 | '))
        .append(Text.aqua('[V]/[C]'))
        .append(Text.white(' 轮盘施法 | '))
        .append(Text.green('[Z]'))
        .append(Text.white(' 角色主动觉醒技 | '))
        .append(Text.gold('[~]'))
        .append(Text.white(' 全方块连锁挖矿。'))
    )
    player.tell(Text.gold('=================================================='))
    return
  }

  // 通用防丢失与断线保护：尚未选角且缺少圣印时自动补发，绝不强制弹窗
  ensureAwakeningSigilIfMissing(event.server, player)

  // 重登后若已开启【诸神黄昏桂冠】登神态且背包/副手持有桂冠，恢复飞行与属性加成
  if (pData.getBoolean('ash_crown_godmode')) {
    if (hasItemInInventoryOrHand(player, 'kubejs:crown_of_cataclysm')) {
      applyCrownGodMode(player)
    } else {
      revokeCrownGodMode(player, event.server, false)
    }
  }
})

// 1.5 玩家重生保护：未觉醒前死亡丢失圣印自动补发；若处于登神态则同步恢复属性与飞行
PlayerEvents.respawned(event => {
  const player = event.player
  ensureAwakeningSigilIfMissing(event.server, player)
  if (player.persistentData.getBoolean('ash_crown_godmode')) {
    if (hasItemInInventoryOrHand(player, 'kubejs:crown_of_cataclysm')) {
      applyCrownGodMode(player)
    } else {
      revokeCrownGodMode(player, event.server, false)
    }
  }
})

// 2. 右键使用【宿命觉醒圣印】：立即消耗消失（一次性道具）并打开六大角色选择弹窗！
ItemEvents.rightClicked('kubejs:awakening_sigil', event => {
  const player = event.player
  event.item.count--
  player.persistentData.putBoolean('ash_arcana_opening_popup', true)

  event.server.runCommandSilent(
    `playsound minecraft:block.enchantment_table.use master ${player.username} ~ ~ ~ 1.0 1.1`
  )
  event.server.runCommandSilent(`origin gui ${player.username} origins:origin`)
})

// 2.5 右键使用【诸神黄昏桂冠】：一键开启 / 关闭「登神态」（自由飞行 · 真无敌 · 剑魔伤害拉满，不消耗本体）
ItemEvents.rightClicked('kubejs:crown_of_cataclysm', event => {
  const player = event.player
  const server = event.server
  if (player.persistentData.getBoolean('ash_crown_godmode')) {
    revokeCrownGodMode(player, server, true)
    server.runCommandSilent(`playsound minecraft:block.beacon.deactivate master ${player.username} ~ ~ ~ 0.9 1.0`)
    player.tell(Text.gray('✦ 已关闭【诸神黄昏桂冠】登神态，恢复常规冒险状态。'))
  } else {
    applyCrownGodMode(player)
    server.runCommandSilent(`playsound minecraft:block.beacon.activate master ${player.username} ~ ~ ~ 1.0 1.2`)
    server.runCommandSilent(`particle minecraft:totem_of_undying ${player.x} ${player.y + 1.1} ${player.z} 0.6 0.8 0.6 0.2 50`)
    player.tell(
      Text.gold('✦ 诸神降临！已开启【诸神黄昏桂冠】登神态：')
        .append(Text.yellow('创造级自由飞行 · 全伤害真无敌 · 近战/法术伤害拉满'))
        .append(Text.gray('（再次手持右键可随时关闭）。'))
    )
  }
})

// 辅助：优先穿戴到对应空盔甲/副手栏位，若栏位已有物品则放入背包
function equipSlotOrGive(server, player, slotName, currentItem, itemId) {
  if (!itemId) return
  if (!currentItem || currentItem.empty) {
    server.runCommandSilent(`item replace entity ${player.username} ${slotName} with ${itemId}`)
  } else {
    player.give(itemId)
  }
}

// 3. 监听弹窗确认选角回调 & 角色主动觉醒技特效
PlayerEvents.tick(event => {
  const player = event.player
  // 用实体 tickCount 节流（每 5 tick 检查一次）
  if (player.tickCount % 5 !== 0) return

  const server = event.server
  const tags = player.tags

  // A. 检测玩家在弹窗中确认选择的角色（Rhino 下避免 for-of 解构与循环内 const）
  const classIds = Object.keys(CLASS_DATA)
  for (let i = 0; i < classIds.length; i++) {
    let classId = classIds[i]
    let info = CLASS_DATA[classId]
    let gainedTag = `ash_gained_${classId}`
    if (tags.contains(gainedTag)) {
      tags.remove(gainedTag)
      for (let j = 0; j < classIds.length; j++) {
        tags.remove(`ash_class_${classIds[j]}`)
      }
      tags.add(`ash_class_${classId}`)

      player.persistentData.putBoolean('ash_arcana_class_chosen', true)
      player.persistentData.putBoolean('ash_arcana_opening_popup', false)

      if (!player.persistentData.getBoolean('ash_arcana_gear_granted')) {
        player.persistentData.putBoolean('ash_arcana_gear_granted', true)

        equipSlotOrGive(server, player, 'armor.head', player.headArmorItem, info.armor.head)
        equipSlotOrGive(server, player, 'armor.chest', player.chestArmorItem, info.armor.chest)
        equipSlotOrGive(server, player, 'armor.legs', player.legsArmorItem, info.armor.legs)
        equipSlotOrGive(server, player, 'armor.feet', player.feetArmorItem, info.armor.feet)
        equipSlotOrGive(server, player, 'weapon.offhand', player.offHandItem, info.armor.offhand)

        for (let k = 0; k < info.items.length; k++) {
          player.give(info.items[k])
        }

        // 自动习得闪避与格挡技能，落地即可翻滚/滑步拼刀
        let starterSkills = STARTER_COMBAT_SKILLS[classId]
        server.runCommandSilent(`epicfight skill add ${player.username} dodge ${starterSkills.dodge}`)
        server.runCommandSilent(`epicfight skill add ${player.username} guard ${starterSkills.guard}`)

        server.runCommandSilent(
          `playsound minecraft:ui.toast.challenge_complete master ${player.username} ~ ~ ~ 0.85 1.1`
        )
        player.tell(
          Text.gold('✦ 宿命觉醒！你已化身为 ')
            .append(Text.yellow(info.title))
            .append(Text.gold('，专属属性、主动觉醒技 [Z]、闪避/格挡战技与初始武装已全部就绪！'))
        )
      } else {
        server.runCommandSilent(
          `playsound minecraft:block.beacon.power_select master ${player.username} ~ ~ ~ 1.0 1.15`
        )
        player.tell(
          Text.lightPurple('✦ 转职完成！你的角色能力与属性已切换为 ')
            .append(Text.yellow(info.title))
            .append(Text.gray('（初始装备仅首次觉醒发放）。'))
        )
      }
    }
  }

  // B. 角色主动觉醒技 [Z] 额外动作与粒子表现
  if (tags.contains('ash_skill_vanguard')) {
    tags.remove('ash_skill_vanguard')
    server.runCommandSilent(`particle minecraft:explosion_emitter ${player.x} ${player.y + 0.5} ${player.z} 0 0 0 0 1`)
    const nearby = player.level.getEntitiesWithin(player.boundingBox.inflate(5.5))
    for (let ent of nearby) {
      if (ent !== player && ent.monster && ent.living) {
        let dx = ent.x - player.x
        let dz = ent.z - player.z
        let len = Math.max(0.1, Math.sqrt(dx * dx + dz * dz))
        ent.setMotion((dx / len) * 1.15, 0.42, (dz / len) * 1.15)
      }
    }
  }

  if (tags.contains('ash_skill_spellsword')) {
    tags.remove('ash_skill_spellsword')
    const yawRad = (player.yaw * Math.PI) / 180
    const vx = -Math.sin(yawRad) * 1.45
    const vz = Math.cos(yawRad) * 1.45
    player.setMotion(vx, 0.28, vz)
    player.hurtMarked = true
    server.runCommandSilent(`particle minecraft:electric_spark ${player.x} ${player.y + 1} ${player.z} 0.4 0.5 0.4 0.15 35`)
  }

  if (tags.contains('ash_skill_paladin')) {
    tags.remove('ash_skill_paladin')
    player.removeEffect('minecraft:poison')
    player.removeEffect('minecraft:wither')
    player.removeEffect('minecraft:weakness')
    player.heal(6.0)
    server.runCommandSilent(`particle minecraft:totem_of_undying ${player.x} ${player.y + 1} ${player.z} 0.6 0.6 0.6 0.15 40`)
    const allies = player.level.getEntitiesWithin(player.boundingBox.inflate(6.0))
    for (let ent of allies) {
      if (ent !== player && ent.player) {
        ent.heal(6.0)
        server.runCommandSilent(`effect give ${ent.username} minecraft:regeneration 8 1`)
      }
    }
  }

  if (tags.contains('ash_skill_arcanist')) {
    tags.remove('ash_skill_arcanist')
    server.runCommandSilent(`particle minecraft:enchant ${player.x} ${player.y + 1.2} ${player.z} 0.6 0.6 0.6 0.5 60`)
  }

  if (tags.contains('ash_skill_assassin')) {
    tags.remove('ash_skill_assassin')
    server.runCommandSilent(`particle minecraft:large_smoke ${player.x} ${player.y + 0.8} ${player.z} 0.4 0.5 0.4 0.05 25`)
  }

  if (tags.contains('ash_skill_necromancer')) {
    tags.remove('ash_skill_necromancer')
    server.runCommandSilent(`particle minecraft:crimson_spore ${player.x} ${player.y + 1} ${player.z} 0.6 0.6 0.6 0.1 50`)
  }

  // C. 【诸神黄昏桂冠】登神态维稳：检查桂冠仍在背包/副手、跨维度续飞、重放临时属性、满状态与金色神辉粒子
  if (player.persistentData.getBoolean('ash_crown_godmode')) {
    if (!hasItemInInventoryOrHand(player, 'kubejs:crown_of_cataclysm')) {
      revokeCrownGodMode(player, server, true)
      player.tell(Text.gray('✦ 【诸神黄昏桂冠】已移出背包与副手，登神态自动收回。'))
    } else {
      // KubeJS 属性修饰符为临时修饰符，跨维度克隆后可能丢失；仅在检测到属性缺失时按需重放，避免每 5 tick 先删后加导致法力条闪烁
      if (player.getAttributeTotalValue('minecraft:generic.attack_damage') < 500) {
        applyCrownAttributes(player)
      }
      if (!player.isCreative() && !player.isSpectator() && !player.abilities.mayfly) {
        player.abilities.mayfly = true
        player.onUpdateAbilities()
      }
      if (player.health < player.maxHealth) {
        player.health = player.maxHealth
      }
      if (player.foodLevel < 20) {
        player.foodLevel = 20
      }
      if (player.remainingFireTicks > 0) {
        player.remainingFireTicks = 0
      }
      for (let d = 0; d < CROWN_DEBUFFS.length; d++) {
        player.removeEffect(CROWN_DEBUFFS[d])
      }
      if (player.tickCount % 20 === 0) {
        server.runCommandSilent(`particle minecraft:end_rod ${player.x} ${player.y + 0.6} ${player.z} 0.35 0.5 0.35 0.01 2`)
      }
    }
  }
})

// 3.5 【诸神黄昏桂冠】真·全伤害无敌：底层直接拦截一切物理/魔法/穿甲/火焰/深渊/虚空伤害
EntityEvents.hurt(event => {
  const ent = event.entity
  if (!ent || !ent.player) return
  if (!ent.persistentData.getBoolean('ash_crown_godmode')) return
  if (!hasItemInInventoryOrHand(ent, 'kubejs:crown_of_cataclysm')) return

  // 防止在末地坠入虚空无限卡在低空
  if (ent.y < -68) {
    ent.setMotion(0, 1.6, 0)
    ent.hurtMarked = true
  }
  event.cancel()
})

// 4. 猩红死灵师被动【灵魂收割】 & 玩家击杀全纪元 Boss 必掉【晨星金币】
EntityEvents.death(event => {
  const killer = event.source && event.source.player
  if (!killer) return

  if (killer.tags.contains('ash_class_necromancer') && event.entity.monster) {
    killer.heal(3.0)
  }

  let entId = String(event.entity.type)
  let coinReward = BOSS_COIN_REWARDS[entId]
  if (coinReward && coinReward > 0) {
    killer.give(`${coinReward}x kubejs:adventurer_coin`)
    killer.tell(Text.yellow(`✦ 讨伐强敌战利品：获得 ${coinReward} 枚【晨星金币】！`))
  }
})
