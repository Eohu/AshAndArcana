// 《灰烬与奥术》v2.0 角色觉醒圣印（一次性消耗弹窗触发）、自动穿戴初始武装与专属技能特效逻辑

function ashCharParticle(server, entity, particleId, dy, dxSpread, dySpread, dzSpread, speed, count) {
  if (!server || !entity) return
  let dim = String(entity.level.dimension)
  let x = Number(entity.x).toFixed(2)
  let y = (Number(entity.y) + (dy || 0)).toFixed(2)
  let z = Number(entity.z).toFixed(2)
  server.runCommandSilent(
    'execute in ' + dim + ' run particle ' + particleId + ' ' +
    x + ' ' + y + ' ' + z + ' ' + dxSpread + ' ' + dySpread + ' ' + dzSpread + ' ' + speed + ' ' + count
  )
}

function ashCharSound(server, player, soundId, volume, pitch) {
  if (!server || !player) return
  server.runCommandSilent(
    'execute at ' + player.username + ' run playsound ' + soundId +
    ' master ' + player.username + ' ~ ~ ~ ' + volume + ' ' + pitch
  )
}

function ashCharSetMotion(entity, vx, vy, vz) {
  if (!entity) return
  entity.setMotionX(vx)
  entity.setMotionY(vy)
  entity.setMotionZ(vz)
  entity.hurtMarked = true
}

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
      '3x kubejs:mystery_scroll_pouch',
      '8x irons_spellbooks:arcane_essence',
      '2x irons_spellbooks:common_ink',
      '2x irons_spellbooks:greater_healing_potion',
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
      '2x kubejs:mystery_scroll_pouch',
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
      '2x kubejs:mystery_scroll_pouch',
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
      '3x kubejs:mystery_scroll_pouch',
      '4x irons_spellbooks:blood_vial',
      '2x irons_spellbooks:greater_healing_potion',
      '8x minecraft:cooked_beef'
    ]
  }
}

// 各流派首次觉醒时自动习得的史诗战斗基础技能（史诗战斗默认不带任何闪避技能，否则教程里的 [X] 翻滚按了没反应）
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
  // v3.0 天境支线
  'aether:slider': 4,
  'aether:valkyrie_queen': 5,
  'aether:sun_spirit': 5,
  // 第二纪元：炼狱与深渊霸主
  'bosses_of_mass_destruction:gauntlet': 5,
  'bosses_of_mass_destruction:void_blossom': 5,
  'minecraft:wither': 5,
  'minecraft:warden': 5,
  'irons_spellbooks:fire_boss': 6,
  'cataclysm:netherite_monstrosity': 6,
  'cataclysm:ignis': 6,
  // v3.0 深海灾变
  'aquamirae:captain_cornelia': 6,
  // 第三纪元：终局灾变诸神
  'minecraft:ender_dragon': 8,
  'cataclysm:ender_guardian': 8,
  'bosses_of_mass_destruction:obsidilith': 8,
  'cataclysm:the_harbinger': 8,
  'cataclysm:ancient_remnant': 8,
  'cataclysm:the_leviathan': 8,
  'cataclysm:maledictus': 8,
  'cataclysm:scylla': 8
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

// 读取 Origins 真实职业容器（避免仅凭持久化布尔标记误判而覆盖已觉醒职业）
let IOriginContainerClass = null
try {
  IOriginContainerClass = Java.loadClass('io.github.edwinmindcraft.origins.api.capabilities.IOriginContainer')
} catch (e) {
  IOriginContainerClass = null
}

function extractResourceLocation(resourceKey) {
  if (!resourceKey) return ''
  try {
    if (typeof resourceKey.location === 'function') {
      return String(resourceKey.location())
    }
  } catch (e) {}
  // 兜底解析 ResourceKey[registry / namespace:path]
  let raw = String(resourceKey)
  let slashIdx = raw.lastIndexOf('/')
  let endIdx = raw.lastIndexOf(']')
  if (slashIdx !== -1 && endIdx > slashIdx) {
    return raw.substring(slashIdx + 1, endIdx).trim()
  }
  return raw
}

function getActualOriginState(player) {
  if (!IOriginContainerClass) {
    return { known: false, originId: null, classId: null }
  }
  try {
    let opt = IOriginContainerClass.get(player)
    if (!opt || !opt.isPresent()) {
      return { known: false, originId: null, classId: null }
    }
    let container = opt.orElse(null)
    if (!container) {
      return { known: false, originId: null, classId: null }
    }
    let originsMap = container.getOrigins()
    let entries = originsMap.entrySet().toArray()
    let foundOriginId = 'origins:empty'
    for (let i = 0; i < entries.length; i++) {
      let layerId = extractResourceLocation(entries[i].getKey())
      if (layerId === 'origins:origin') {
        foundOriginId = extractResourceLocation(entries[i].getValue())
        break
      }
    }
    let classId = null
    if (foundOriginId && foundOriginId.indexOf('ash_arcana:') === 0) {
      let candidate = foundOriginId.substring('ash_arcana:'.length)
      if (CLASS_DATA[candidate]) {
        classId = candidate
      }
    }
    return { known: true, originId: foundOriginId, classId: classId }
  } catch (e) {
    return { known: false, originId: null, classId: null }
  }
}

function syncClassTag(player, classId) {
  if (!classId || !CLASS_DATA[classId]) return
  let tags = player.tags
  let classIds = Object.keys(CLASS_DATA)
  for (let i = 0; i < classIds.length; i++) {
    let id = classIds[i]
    if (id !== classId) {
      tags.remove(`ash_class_${id}`)
    }
  }
  tags.add(`ash_class_${classId}`)
}

// 辅助：优先穿戴到对应空盔甲/副手栏位，若栏位已有物品则放入背包
function equipSlotOrGive(server, player, slotName, currentItem, itemId) {
  if (!itemId) return
  if (!currentItem || currentItem.empty) {
    server.runCommandSilent(`item replace entity ${player.username} ${slotName} with ${itemId}`)
  } else {
    player.give(itemId)
  }
}

// 统一落地已选职业：写入持久化职业 ID、同步标签，并在首次觉醒时发放初始武装与基础战技
function finalizeClassSelection(server, player, classId, isSilentRestore) {
  let info = CLASS_DATA[classId]
  if (!info) return

  let pData = player.persistentData
  syncClassTag(player, classId)
  pData.putString('ash_arcana_class_id', classId)
  pData.putBoolean('ash_arcana_class_chosen', true)
  pData.putBoolean('ash_arcana_opening_popup', false)

  if (!pData.getBoolean('ash_arcana_gear_granted')) {
    pData.putBoolean('ash_arcana_gear_granted', true)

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

    ashCharSound(server, player, 'minecraft:ui.toast.challenge_complete', 0.85, 1.1)
    player.tell(
      Text.gold('✦ 宿命觉醒！你已化身为 ')
        .append(Text.yellow(info.title))
        .append(Text.gold('，专属属性、主动觉醒技 [Q]、闪避/格挡战技与初始武装已全部就绪！'))
    )
    return
  }

  if (!isSilentRestore) {
    ashCharSound(server, player, 'minecraft:block.beacon.power_select', 1.0, 1.15)
    player.tell(
      Text.lightPurple('✦ 转职完成！你的角色能力与属性已切换为 ')
        .append(Text.yellow(info.title))
        .append(Text.gray('（初始装备仅首次觉醒发放）。'))
    )
  }
}

// 消费 Origins 选角回调打上的 ash_gained_<职业> 标签（在 tick、登录、重生前都可立即调用）
function processPendingClassSelection(server, player) {
  let tags = player.tags
  let classIds = Object.keys(CLASS_DATA)
  let handled = false
  for (let i = 0; i < classIds.length; i++) {
    let classId = classIds[i]
    let gainedTag = `ash_gained_${classId}`
    if (tags.contains(gainedTag)) {
      tags.remove(gainedTag)
      let pData = player.persistentData
      let silentRestore = pData.getBoolean('ash_arcana_silent_restore')
      if (silentRestore) {
        pData.putBoolean('ash_arcana_silent_restore', false)
      }
      finalizeClassSelection(server, player, classId, silentRestore)
      handled = true
    }
  }
  return handled
}

// 通用职业持久化护盾 + 圣印防丢失兜底：
// 1. 先消费挂起的选角回调标签，并核对 Origins 真实职业，绝不把已觉醒职业洗回未觉醒；
// 2. 若玩家已觉醒但因异常导致 Origin 为空，则按持久化职业 ID 自动恢复；
// 3. 仅在确认尚未觉醒且主背包/副手缺失圣印时才补发圣印。
function ensureAwakeningSigilIfMissing(server, player) {
  processPendingClassSelection(server, player)

  const pData = player.persistentData
  const actual = getActualOriginState(player)

  // 情况 1：Origins 容器中已经是合法六大职业之一 -> 同步持久化状态与职业标签，绝不重置
  if (actual.classId) {
    if (!pData.getBoolean('ash_arcana_gear_granted')) {
      finalizeClassSelection(server, player, actual.classId, true)
    } else {
      pData.putString('ash_arcana_class_id', actual.classId)
      pData.putBoolean('ash_arcana_class_chosen', true)
      pData.putBoolean('ash_arcana_opening_popup', false)
      syncClassTag(player, actual.classId)
    }
    return
  }

  // 情况 2：持久化已记录职业（已觉醒玩家），但当前 Origin 异常丢失（例如转职弹窗中途死亡/断线）-> 自动恢复原职业
  const savedClassId = String(pData.getString('ash_arcana_class_id') || '')
  if (savedClassId && CLASS_DATA[savedClassId]) {
    pData.putBoolean('ash_arcana_class_chosen', true)
    pData.putBoolean('ash_arcana_opening_popup', false)
    syncClassTag(player, savedClassId)
    if (actual.known && actual.originId !== `ash_arcana:${savedClassId}`) {
      pData.putBoolean('ash_arcana_silent_restore', true)
      server.runCommandSilent(`origin set ${player.username} origins:origin ash_arcana:${savedClassId}`)
      player.tell(
        Text.yellow('✦ 已为你自动恢复已觉醒职业：')
          .append(Text.gold(CLASS_DATA[savedClassId].title))
          .append(Text.yellow('。'))
      )
    }
    return
  }

  if (pData.getBoolean('ash_arcana_class_chosen')) return

  // 情况 3：真正尚未觉醒的玩家
  if (pData.getBoolean('ash_arcana_opening_popup')) {
    pData.putBoolean('ash_arcana_opening_popup', false)
    if (!actual.known || actual.originId === 'origins:empty') {
      server.runCommandSilent(`origin set ${player.username} origins:origin ash_arcana:unawakened`)
    }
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
    player.tell(Text.gold('  ✦ 欢迎来到《灰烬与奥术：剑魔纪元》v3.0 ✦'))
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
        .append(Text.green('[Q]'))
        .append(Text.white(' 角色主动觉醒技 | '))
        .append(Text.gold('[~]'))
        .append(Text.white(' 全方块连锁挖矿。'))
    )
    player.tell(
      Text.white('  4. 按 ')
        .append(Text.yellow('[N]'))
        .append(Text.white(' 打开 Pufferfish 天赋树；按 '))
        .append(Text.yellow('[O]'))
        .append(Text.white(' 查看职业面板，按 '))
        .append(Text.yellow('[左 Alt]'))
        .append(Text.white(' 打开 Relics 遗物能力栏。'))
    )
    player.tell(
      Text.white('  5. 按 ')
        .append(Text.yellow('[G]'))
        .append(Text.white(' 打开任务书，查看六条职业专精线与 18 件本命神器；天境与彼岸为并行主线，不阻塞旧主线登神桂冠。'))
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

// 2. 圣印只允许首次觉醒，箱中留存、转交或补发的圣印也要检查使用者当前状态。
ItemEvents.rightClicked('kubejs:awakening_sigil', event => {
  const player = event.player
  processPendingClassSelection(event.server, player)
  const data = player.persistentData
  const actual = getActualOriginState(player)
  if (actual.classId || CLASS_DATA[String(data.getString('ash_arcana_class_id'))] ||
      data.getBoolean('ash_arcana_class_chosen') || data.getBoolean('ash_arcana_gear_granted')) {
    player.tell(Text.yellow('✦ 你已觉醒。转职请在晨星公会商店用 8 枚晨星金币兑换【转职圣球】。'))
    return
  }
  if (data.getBoolean('ash_arcana_opening_popup')) return
  if (event.server.runCommandSilent(`origin gui ${player.username} origins:origin`) <= 0) {
    player.tell(Text.yellow('✦ 未能打开选角界面，圣印已保留。请稍后再试。'))
    return
  }
  event.item.count--
  data.putBoolean('ash_arcana_opening_popup', true)
  ashCharSound(event.server, player, 'minecraft:block.enchantment_table.use', 1.0, 1.1)
})

// 2.2 右键使用【神秘卷轴袋】：消耗 1 个，通过铁之咒语原生战利品表随机开出 3 张真实法术卷轴
ItemEvents.rightClicked('kubejs:mystery_scroll_pouch', event => {
  const player = event.player
  const server = event.server
  if (!player.isCreative()) {
    event.item.count--
  }

  server.runCommandSilent(`loot give ${player.username} loot irons_spellbooks:magic_items/scroll_pouch`)
  ashCharSound(server, player, 'minecraft:item.bundle.drop_contents', 1.0, 1.15)
  ashCharParticle(server, player, 'minecraft:enchant', 1.1, 0.45, 0.45, 0.45, 0.35, 28)
  player.tell(Text.aqua('✦ 打开【神秘卷轴袋】，获得了 3 张随机学派法术卷轴！'))
})

// 2.5 右键使用【诸神黄昏桂冠】：一键开启 / 关闭「登神态」（自由飞行 · 真无敌 · 剑魔伤害拉满，不消耗本体）
ItemEvents.rightClicked('kubejs:crown_of_cataclysm', event => {
  const player = event.player
  const server = event.server
  if (player.persistentData.getBoolean('ash_crown_godmode')) {
    revokeCrownGodMode(player, server, true)
    ashCharSound(server, player, 'minecraft:block.beacon.deactivate', 0.9, 1.0)
    player.tell(Text.gray('✦ 已关闭【诸神黄昏桂冠】登神态，恢复常规冒险状态。'))
  } else {
    applyCrownGodMode(player)
    ashCharSound(server, player, 'minecraft:block.beacon.activate', 1.0, 1.2)
    ashCharParticle(server, player, 'minecraft:totem_of_undying', 1.1, 0.6, 0.8, 0.6, 0.2, 50)
    player.tell(
      Text.gold('✦ 诸神降临！已开启【诸神黄昏桂冠】登神态：')
        .append(Text.yellow('创造级自由飞行 · 全伤害真无敌 · 近战/法术伤害拉满'))
        .append(Text.gray('（再次手持右键可随时关闭）。'))
    )
  }
})

// 3. 监听弹窗确认选角回调 & 角色主动觉醒技特效
PlayerEvents.tick(event => {
  const player = event.player
  // KubeJS EntityMixin 将 Entity.tickCount (f_19797_) 重映射为 age，不可使用 player.tickCount（恒为 undefined）
  const tick = player.age | 0
  if (tick % 5 !== 0) return

  const server = event.server
  const tags = player.tags

  // A. 检测玩家在弹窗中确认选择的角色
  processPendingClassSelection(server, player)

  // B. 角色主动觉醒技 [Q] 额外动作与粒子表现
  if (tags.contains('ash_skill_vanguard')) {
    tags.remove('ash_skill_vanguard')
    ashCharParticle(server, player, 'minecraft:explosion_emitter', 0.5, 0, 0, 0, 0, 1)
    const nearby = player.level.getEntitiesWithin(player.boundingBox.inflate(5.5))
    for (let ent of nearby) {
      if (ent !== player && ent.monster && ent.living) {
        let dx = ent.x - player.x
        let dz = ent.z - player.z
        let len = Math.max(0.1, Math.sqrt(dx * dx + dz * dz))
        ashCharSetMotion(ent, (dx / len) * 1.15, 0.42, (dz / len) * 1.15)
      }
    }
  }

  if (tags.contains('ash_skill_spellsword')) {
    tags.remove('ash_skill_spellsword')
    const yawRad = (player.yaw * Math.PI) / 180
    const vx = -Math.sin(yawRad) * 1.45
    const vz = Math.cos(yawRad) * 1.45
    ashCharSetMotion(player, vx, 0.28, vz)
    ashCharParticle(server, player, 'minecraft:electric_spark', 1, 0.4, 0.5, 0.4, 0.15, 35)
  }

  if (tags.contains('ash_skill_paladin')) {
    tags.remove('ash_skill_paladin')
    player.removeEffect('minecraft:poison')
    player.removeEffect('minecraft:wither')
    player.removeEffect('minecraft:weakness')
    player.heal(6.0)
    ashCharParticle(server, player, 'minecraft:totem_of_undying', 1, 0.6, 0.6, 0.6, 0.15, 40)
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
    ashCharParticle(server, player, 'minecraft:enchant', 1.2, 0.6, 0.6, 0.6, 0.5, 60)
  }

  if (tags.contains('ash_skill_assassin')) {
    tags.remove('ash_skill_assassin')
    ashCharParticle(server, player, 'minecraft:large_smoke', 0.8, 0.4, 0.5, 0.4, 0.05, 25)
  }

  if (tags.contains('ash_skill_necromancer')) {
    tags.remove('ash_skill_necromancer')
    ashCharParticle(server, player, 'minecraft:crimson_spore', 1, 0.6, 0.6, 0.6, 0.1, 50)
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
      if (tick % 20 === 0) {
        ashCharParticle(server, player, 'minecraft:end_rod', 0.6, 0.35, 0.5, 0.35, 0.01, 2)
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
    ashCharSetMotion(ent, 0, 1.6, 0)
  }
  event.cancel()
})

// 4. 猩红死灵师被动【灵魂收割】 & 玩家击杀全纪元 Boss 必掉【晨星金币】
EntityEvents.death(event => {
  const killer = event.source && event.source.player
  if (!killer) return

  const isNecromancer =
    killer.persistentData.getString('ash_arcana_class_id') === 'necromancer' ||
    killer.tags.contains('ash_class_necromancer')
  if (isNecromancer && event.entity.monster) {
    killer.heal(3.0)
  }

  let entId = String(event.entity.type)
  let coinReward = BOSS_COIN_REWARDS[entId]
  if (coinReward && coinReward > 0) {
    killer.give(`${coinReward}x kubejs:adventurer_coin`)
    killer.tell(Text.yellow(`✦ 讨伐强敌战利品：获得 ${coinReward} 枚【晨星金币】！`))
  }
})
