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

  // 异常断线保护：若右键消耗了圣印打开弹窗、但尚未点击确认就意外掉线，重连时退还圣印并保持不自动弹窗
  if (pData.getBoolean('ash_arcana_opening_popup') && !pData.getBoolean('ash_arcana_class_chosen')) {
    pData.putBoolean('ash_arcana_opening_popup', false)
    event.server.runCommandSilent(`origin set ${player.username} origins:origin ash_arcana:unawakened`)
    player.give('kubejs:awakening_sigil')
    player.tell(Text.yellow('✦ 检测到上次选角尚未确认，已为你返还【宿命觉醒圣印】。'))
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
})

// 4. 猩红死灵师被动【灵魂收割】：亲手击杀敌对怪物时回复 3 点生命值
EntityEvents.death(event => {
  const killer = event.source && event.source.player
  if (!killer) return
  if (killer.tags.contains('ash_class_necromancer') && event.entity.monster) {
    killer.heal(3.0)
  }
})
