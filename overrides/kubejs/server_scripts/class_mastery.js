// 《灰烬与奥术》v3.0 六大职业专精共鸣与职业二觉
// 全部成长状态以 persistentData 为真值源，死亡/重生/跨维度不会丢失。
// 武器分类标签位于 data/ash_arcana/tags/items/class_*.json，由 Epic Fight 能力数据与全模组物品名共同生成。

const ASH_V3_CLASS_NAMES = {
  vanguard: '誓约重骑',
  arcanist: '星辉学者',
  spellsword: '雷鸣剑圣',
  paladin: '圣殿行者',
  assassin: '暗影刺客',
  necromancer: '猩红死灵师'
}

// 二阶/三阶本命神器 ID：持有任意一件即自动永久解锁对应职业二觉
const ASH_V3_AWAKE2_ITEMS = {
  vanguard: ['kubejs:vanguard_bulwark_greatsword_t2', 'kubejs:vanguard_sky_verdict_t3'],
  arcanist: ['kubejs:arcanist_astral_wand_t2', 'kubejs:arcanist_myriad_staff_t3'],
  spellsword: ['kubejs:spellsword_violet_tachi_t2', 'kubejs:spellsword_heaven_tachi_t3'],
  paladin: ['kubejs:paladin_seraph_sword_t2', 'kubejs:paladin_daybreak_greatsword_t3'],
  assassin: ['kubejs:assassin_ghost_twinblade_t2', 'kubejs:assassin_eternal_voidblade_t3'],
  necromancer: ['kubejs:necromancer_bloodreaper_scythe_t2', 'kubejs:necromancer_abyssal_scythe_t3']
}

function ashV3GetClass(player) {
  let cls = String(player.persistentData.getString('ash_arcana_class_id') || '')
  if (!ASH_V3_CLASS_NAMES[cls]) return ''
  return cls
}

function ashV3MainHandClassWeapon(player, cls) {
  let item = player.mainHandItem
  if (!item || item.empty) return false
  return item.hasTag('ash_arcana:class_' + cls)
}

function ashV3MainHandArtifactTier(player) {
  let item = player.mainHandItem
  if (!item || item.empty) return 0
  if (item.hasTag('ash_arcana:artifact_tier3')) return 3
  if (item.hasTag('ash_arcana:artifact_tier2')) return 2
  if (item.hasTag('ash_arcana:artifact_tier1')) return 1
  return 0
}

function ashV3Awake2(player, cls) {
  if (!cls) return false
  return player.persistentData.getBoolean('ash_v3_awake2_' + cls)
}

function ashV3Cooldown(player, key, ticks) {
  let pData = player.persistentData
  let now = player.age | 0
  let last = pData.getInt(key) | 0
  // 重生后 age 可能重新计数，负数差值必须视为冷却已结束
  if (last > 0 && now >= last && now - last < ticks) return false
  pData.putInt(key, now)
  return true
}

function ashV3AddEffect(entity, effectId, duration, amplifier, showParticles) {
  if (!entity || !entity.potionEffects) return
  entity.potionEffects.add(effectId, duration, amplifier, false, showParticles !== false)
}

function ashV3SetMotion(entity, vx, vy, vz) {
  if (!entity) return
  entity.setMotionX(vx)
  entity.setMotionY(vy)
  entity.setMotionZ(vz)
  entity.hurtMarked = true
}

function ashV3Particle(server, entity, particleId, dy, dxSpread, dySpread, dzSpread, speed, count) {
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

function ashV3Sound(server, player, soundId, volume, pitch) {
  if (!server || !player) return
  server.runCommandSilent(
    'execute at ' + player.username + ' run playsound ' + soundId +
    ' master ' + player.username + ' ~ ~ ~ ' + volume + ' ' + pitch
  )
}

let ashV3InInternalDamage = false

function ashV3DealPlayerDamage(attacker, target, amount, useTrueDamage) {
  if (!attacker || !target || !target.alive || amount <= 0) return
  // 未指定时沿用 true（indirectMagic）；false 时走普通玩家归属伤害，正常受护甲与盾影响
  let trueDamage = useTrueDamage !== false
  let src = trueDamage
    ? target.damageSources().indirectMagic(attacker, attacker)
    : target.damageSources().playerAttack(attacker)
  ashV3InInternalDamage = true
  try {
    target.attack(src, amount)
  } finally {
    ashV3InInternalDamage = false
  }
}

function ashV3DealBonusDamage(server, attacker, target, bonusDmg, useTrueDamage) {
  if (!server || !attacker || !target || !target.alive || bonusDmg <= 0) return
  server.scheduleInTicks(1, () => {
    if (!attacker || !target || !target.alive) return
    let prevInvul = target.invulnerableTime
    try {
      target.invulnerableTime = 0
      ashV3DealPlayerDamage(attacker, target, bonusDmg, useTrueDamage)
    } finally {
      target.invulnerableTime = prevInvul
    }
  })
}

// 旧版用玩家名和随机数成对打标。仅清理同时符合两枚标签和专属名称的旧护卫。
function ashV3LegacyGuard(guard) {
  const tags = guard.tags.toArray()
  for (let i = 0; i < tags.length; i++) {
    const match = /^(ash_v3_nec_guard_.+)_\d{1,9}$/.exec(String(tags[i]))
    if (match && guard.tags.contains(match[1]) && guard.customName &&
        String(guard.customName.string) === '猩红骸骨护卫') return true
  }
  return false
}

// Forge 在召唤、区块重载和读档时都会触发实体加入。只为本次实体实例安排剩余寿命。
EntityEvents.spawned('minecraft:iron_golem', event => {
  const guard = event.entity
  if (!guard.tags.contains('ash_v3_nec_guard')) {
    if (!guard.tags.isEmpty() && ashV3LegacyGuard(guard)) event.cancel()
    return
  }
  const remaining = Number(guard.persistentData.getLong('ash_v3_guard_until')) - Number(guard.level.time)
  if (!isFinite(remaining) || remaining <= 0) {
    event.cancel()
    return
  }
  event.server.scheduleInTicks(Math.min(remaining, 600), () => {
    if (guard.alive) guard.discard()
  })
})

function ashV3TryAwaken2(player, cls, server) {
  if (!cls || ashV3Awake2(player, cls)) return
  let ids = ASH_V3_AWAKE2_ITEMS[cls]
  if (!ids) return
  let owned = false
  for (let i = 0; i < ids.length; i++) {
    if (player.inventory.count(ids[i]) > 0 || player.isHoldingInAnyHand(ids[i])) {
      owned = true
      break
    }
  }
  if (!owned) return

  player.persistentData.putBoolean('ash_v3_awake2_' + cls, true)
  player.tell(
    Text.gold('✦ 二觉觉醒！')
      .append(Text.yellow('【' + ASH_V3_CLASS_NAMES[cls] + '】'))
      .append(Text.gold('的本命神器共鸣已升华，永久获得二觉被动强化。'))
  )
  if (server) {
    ashV3Sound(server, player, 'minecraft:ui.toast.challenge_complete', 0.8, 1.15)
    ashV3Particle(server, player, 'minecraft:totem_of_undying', 1.1, 0.5, 0.7, 0.5, 0.15, 30)
  }
}

function ashV3SetArcanistResonance(player, active, awake2) {
  let sp = awake2 ? 0.25 : 0.15
  let regen = awake2 ? 0.15 : 0.10
  let speed = awake2 ? 0.06 : 0.04

  player.removeAttribute('irons_spellbooks:spell_power', 'ash_v3_res_arcane_sp')
  player.removeAttribute('irons_spellbooks:mana_regen', 'ash_v3_res_arcane_regen')
  player.removeAttribute('minecraft:generic.movement_speed', 'ash_v3_res_arcane_move')

  if (!active) return
  player.modifyAttribute('irons_spellbooks:spell_power', 'ash_v3_res_arcane_sp', sp, 'multiply_base')
  player.modifyAttribute('irons_spellbooks:mana_regen', 'ash_v3_res_arcane_regen', regen, 'multiply_base')
  player.modifyAttribute('minecraft:generic.movement_speed', 'ash_v3_res_arcane_move', speed, 'multiply_base')
}

function ashV3HasShieldOffhand(player) {
  let off = player.offHandItem
  if (!off || off.empty) return false
  let id = String(off.id)
  return id.indexOf('shield') >= 0 || off.hasTag('forge:shields')
}

function ashV3Shockwave(event, attacker, target, tier, awake2, server) {
  let radius = 3.2 + tier * 0.35 + (awake2 ? 0.5 : 0)
  let nearby = target.level.getEntitiesWithin(target.boundingBox.inflate(radius))
  let damage = 1.0 + tier * 0.5 + (awake2 ? 1.0 : 0)
  for (let i = 0; i < nearby.length; i++) {
    let ent = nearby[i]
    if (!ent || ent === attacker) continue
    if (!ent.living || !ent.monster) continue
    if (ent === target) {
      // 主目标在受击事件内不可同步再次 attack，改由下一 tick 补伤，避免无敌帧冲突与零向量击退
      ashV3DealBonusDamage(server, attacker, target, damage)
      continue
    }
    let dx = ent.x - target.x
    let dz = ent.z - target.z
    let len = Math.max(0.1, Math.sqrt(dx * dx + dz * dz))
    ashV3SetMotion(ent, (dx / len) * 0.9, 0.35, (dz / len) * 0.9)
    ashV3DealPlayerDamage(attacker, ent, damage)
  }
  ashV3Particle(server, target, 'minecraft:explosion_emitter', 0.5, 0, 0, 0, 0, 1)
}

// A. 专精共鸣的命中效果
EntityEvents.hurt(event => {
  // 跳过本脚本内部发出的玩家归属附加/范围伤害，防止递归触发
  if (ashV3InInternalDamage) return
  let source = event.source
  if (!source || !source.player) return
  let attacker = source.player
  let target = event.entity
  if (!target || target === attacker) return

  let cls = ashV3GetClass(attacker)
  if (!cls) return
  if (!ashV3MainHandClassWeapon(attacker, cls)) return

  let tier = ashV3MainHandArtifactTier(attacker)
  let awake2 = ashV3Awake2(attacker, cls)
  let dmg = event.damage
  let server = event.server

  if (cls === 'vanguard') {
    let chance = 0.30 + tier * 0.05 + (awake2 ? 0.10 : 0)
    if (Math.random() < chance && ashV3Cooldown(attacker, 'ash_v3_cd_vanguard', 40)) {
      ashV3Shockwave(event, attacker, target, tier, awake2, server)
      ashV3AddEffect(attacker, 'minecraft:resistance', 60 + tier * 20 + (awake2 ? 20 : 0), 0)
      if (tier >= 2 || awake2) {
        ashV3AddEffect(attacker, 'minecraft:absorption', 60, 0)
      }
    }
  } else if (cls === 'arcanist') {
    let chance = 0.25 + tier * 0.05 + (awake2 ? 0.15 : 0)
    if (Math.random() < chance && ashV3Cooldown(attacker, 'ash_v3_cd_arcanist', 30)) {
      ashV3AddEffect(attacker, 'irons_spellbooks:instant_mana', 1, 0, false)
      ashV3AddEffect(attacker, 'minecraft:speed', 60, 0)
    }
  } else if (cls === 'spellsword') {
    let pData = attacker.persistentData
    let now = attacker.age | 0
    let last = pData.getInt('ash_v3_sword_last') | 0
    let hits = pData.getInt('ash_v3_sword_hits') | 0
    if (last > now || now - last > 60) hits = 0
    hits++
    pData.putInt('ash_v3_sword_last', now)
    pData.putInt('ash_v3_sword_hits', hits)

    let threshold = awake2 ? 2 : 3
    if (hits >= threshold) {
      pData.putInt('ash_v3_sword_hits', 0)
      let radius = 2.6 + tier * 0.3 + (awake2 ? 0.5 : 0)
      let nearby = target.level.getEntitiesWithin(target.boundingBox.inflate(radius))
      let thunderDamage = 1.0 + tier * 0.5 + (awake2 ? 0.75 : 0)
      for (let i = 0; i < nearby.length; i++) {
        let ent = nearby[i]
        if (!ent || ent === attacker) continue
        if (!ent.living || !ent.monster) continue
        if (ent === target) {
          ashV3DealBonusDamage(server, attacker, target, thunderDamage)
          continue
        }
        ashV3DealPlayerDamage(attacker, ent, thunderDamage)
      }
      ashV3AddEffect(attacker, 'minecraft:speed', 50, 0)
      ashV3AddEffect(attacker, 'minecraft:haste', 50, 0)
      ashV3Particle(server, target, 'minecraft:electric_spark', 1.0, 0.5, 0.5, 0.5, 0.2, 35)
      ashV3Sound(server, attacker, 'minecraft:entity.lightning_bolt.thunder', 0.35, 1.5)
    }
  } else if (cls === 'paladin') {
    if (!ashV3HasShieldOffhand(attacker)) return
    if (target.undead) {
      ashV3DealBonusDamage(server, attacker, target, dmg * (0.35 + tier * 0.05 + (awake2 ? 0.25 : 0)))
    }
    attacker.heal(0.5 + tier * 0.3 + (awake2 ? 0.5 : 0))
    if (awake2 || tier >= 2) {
      ashV3AddEffect(attacker, 'minecraft:absorption', 60, 0)
    }
  } else if (cls === 'assassin') {
    let yawRad = (target.yaw * Math.PI) / 180
    let fx = -Math.sin(yawRad)
    let fz = Math.cos(yawRad)
    let dot = (attacker.x - target.x) * fx + (attacker.z - target.z) * fz
    let behind = dot < 0
    let hidden = attacker.hasEffect('minecraft:invisibility')
    if ((hidden || behind) && ashV3Cooldown(attacker, 'ash_v3_cd_assassin', 20)) {
      // 刺客背刺走普通玩家归属伤害，保留击杀归属但不再额外穿甲；其余职业仍按原设计使用真伤
      ashV3DealBonusDamage(server, attacker, target, dmg * (0.8 + tier * 0.2 + (awake2 ? 0.5 : 0)), false)
      ashV3AddEffect(target, 'minecraft:poison', 80 + tier * 20 + (awake2 ? 40 : 0), 0)
      ashV3AddEffect(attacker, 'minecraft:speed', 60, 0)
      ashV3Particle(server, target, 'minecraft:large_smoke', 0.8, 0.3, 0.4, 0.3, 0.05, 18)
    } else if (tier >= 1 && Math.random() < 0.25) {
      ashV3AddEffect(target, 'minecraft:poison', 40, 0)
    }
  } else if (cls === 'necromancer') {
    let rate = 0.15 + tier * 0.02 + (awake2 ? 0.05 : 0)
    attacker.heal(Math.min(dmg * rate, 6.0))
    if (tier >= 2 && Math.random() < 0.3) {
      ashV3AddEffect(target, 'minecraft:wither', 60, 0)
    }
    // 三阶神器：猩红凋零斩成为范围效果
    if (tier >= 3 && ashV3Cooldown(attacker, 'ash_v3_cd_necromancer_t3', 40)) {
      let nearby = target.level.getEntitiesWithin(target.boundingBox.inflate(2.8))
      for (let i = 0; i < nearby.length; i++) {
        let ent = nearby[i]
        if (!ent || ent === attacker) continue
        if (!ent.living || !ent.monster) continue
        ashV3AddEffect(ent, 'minecraft:wither', 60, 0)
        if (ent === target) {
          ashV3DealBonusDamage(server, attacker, target, 0.75)
          continue
        }
        ashV3DealPlayerDamage(attacker, ent, 0.75)
      }
    }
  }
})

// B. 星辉学者：持法杖时的常驻法强/回蓝/移速共鸣
// 每 20 tick 重建一次本脚本专属属性修饰符，避免死亡/跨维度后临时修饰符丢失。
PlayerEvents.tick(event => {
  let player = event.player
  let tick = player.age | 0
  if (tick % 20 !== 0) return
  if (!event.server) return

  let cls = ashV3GetClass(player)
  if (!cls) return

  ashV3TryAwaken2(player, cls, event.server)

  let active = cls === 'arcanist' && ashV3MainHandClassWeapon(player, 'arcanist')
  ashV3SetArcanistResonance(player, active, ashV3Awake2(player, cls))
})

// C. 三阶本命神器的右键主动效果（誓约重骑 / 圣殿行者）
ItemEvents.rightClicked('kubejs:vanguard_sky_verdict_t3', event => {
  let player = event.player
  let server = event.server
  if (ashV3GetClass(player) !== 'vanguard') return
  if (!ashV3Cooldown(player, 'ash_v3_cd_vanguard_t3', 600)) return

  let radius = 5.5
  let nearby = player.level.getEntitiesWithin(player.boundingBox.inflate(radius))
  let damage = 3.0
  for (let i = 0; i < nearby.length; i++) {
    let ent = nearby[i]
    if (!ent || ent === player) continue
    if (!ent.living || !ent.monster) continue
    let dx = ent.x - player.x
    let dz = ent.z - player.z
    let len = Math.max(0.1, Math.sqrt(dx * dx + dz * dz))
    ashV3SetMotion(ent, (dx / len) * 1.35, 0.45, (dz / len) * 1.35)
    ashV3DealPlayerDamage(player, ent, damage)
  }
  ashV3AddEffect(player, 'minecraft:resistance', 120, 0)
  ashV3AddEffect(player, 'minecraft:absorption', 120, 1)
  ashV3Particle(server, player, 'minecraft:explosion_emitter', 0.7, 0, 0, 0, 0, 1)
  ashV3Sound(server, player, 'minecraft:entity.ravager.roar', 0.7, 1.0)
})

ItemEvents.rightClicked('kubejs:paladin_daybreak_greatsword_t3', event => {
  let player = event.player
  let server = event.server
  if (ashV3GetClass(player) !== 'paladin') return
  if (!ashV3Cooldown(player, 'ash_v3_cd_paladin_t3', 600)) return

  let nearby = player.level.getEntitiesWithin(player.boundingBox.inflate(6.0))
  for (let i = 0; i < nearby.length; i++) {
    let ent = nearby[i]
    if (!ent || !ent.player) continue
    ent.heal(4.0)
    ashV3AddEffect(ent, 'minecraft:regeneration', 80, 0)
    ashV3AddEffect(ent, 'minecraft:absorption', 120, 1)
  }
  ashV3Particle(server, player, 'minecraft:totem_of_undying', 1.0, 0.7, 0.7, 0.7, 0.1, 40)
  ashV3Sound(server, player, 'minecraft:item.trident.thunder', 0.5, 1.3)
})

// D. 击杀触发：死灵师临时骸骨护卫与刺客三阶脱战能力
EntityEvents.death(event => {
  let killer = event.source && event.source.player
  if (!killer) return
  if (!event.entity || !event.entity.monster) return

  let cls = ashV3GetClass(killer)
  if (!cls) return
  if (!ashV3MainHandClassWeapon(killer, cls)) return

  let tier = ashV3MainHandArtifactTier(killer)
  let awake2 = ashV3Awake2(killer, cls)

  if (cls === 'assassin' && tier >= 3) {
    ashV3AddEffect(killer, 'minecraft:invisibility', 80, 0)
    ashV3AddEffect(killer, 'minecraft:speed', 80, 0)
  }

  if (cls === 'necromancer') {
    let chance = 0.25 + tier * 0.10 + (awake2 ? 0.15 : 0)
    if (Math.random() < chance && ashV3Cooldown(killer, 'ash_v3_cd_necro_guard', 300)) {
      let server = event.server
      let ownerTag = 'ash_v3_nec_owner_' + String(killer.uuid)
      let target = event.entity
      const until = Math.floor(Number(target.level.time)) + 600
      if (!isFinite(until)) return
      let dim = String(target.level.dimension)
      let x = Number(target.x).toFixed(2)
      let y = Number(target.y).toFixed(2)
      let z = Number(target.z).toFixed(2)
      // 先取当前维度已加载的旧护卫快照，避免误删新护卫或在召唤失败时丢掉旧护卫。
      const guards = target.level.entities.filterSelector('@e[type=minecraft:iron_golem,tag=ash_v3_nec_guard]')
      let summoned = server.runCommandSilent(
        'execute in ' + dim + ' run summon minecraft:iron_golem ' + x + ' ' + y + ' ' + z +
        ' {PlayerCreated:1b,DeathLootTable:"minecraft:empty",Tags:["ash_v3_nec_guard","' + ownerTag + '"],' +
        'KubeJSPersistentData:{ash_v3_guard_until:' + until + 'L},CustomName:\'"猩红骸骨护卫"\',PersistenceRequired:1b,Health:30.0f}'
      )
      if (summoned <= 0) return
      for (let i = 0; i < guards.length; i++) {
        const guard = guards[i]
        if (String(guard.type) === 'minecraft:iron_golem' && guard.tags.contains('ash_v3_nec_guard') &&
            guard.tags.contains(ownerTag)) guard.discard()
      }
      killer.tell(Text.gold('✦ 猩红死灵术唤起了一具临时【猩红骸骨护卫】！'))
    }
  }
})
