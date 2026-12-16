// 《灰烬与奥术》v3.0 职业专精共鸣与本命神器客户端悬浮提示
// 使用 addAdvancedToAll 在查看物品时实时读取物品标签，避免旧式 tag 在客户端脚本加载时尚未同步的问题。

const ASH_V3_TOOLTIP_CLASSES = [
  {
    tag: 'ash_arcana:class_vanguard',
    label: '誓约重骑',
    line: '重击命中概率触发破甲冲击波，同时获得短时抗性提升。'
  },
  {
    tag: 'ash_arcana:class_arcanist',
    label: '星辉学者',
    line: '持握期间提升法术强度、法力回复与移动速度，命中概率回复法力。'
  },
  {
    tag: 'ash_arcana:class_spellsword',
    label: '雷鸣剑圣',
    line: '连续命中触发范围雷霆爆发，并短暂提升攻速与移速。'
  },
  {
    tag: 'ash_arcana:class_paladin',
    label: '圣殿行者',
    line: '副手持盾时，对亡灵额外造成神圣伤害，命中回复生命并获得护盾。'
  },
  {
    tag: 'ash_arcana:class_assassin',
    label: '暗影刺客',
    line: '破隐或绕后背刺造成高额伤害并施加流血毒伤。'
  },
  {
    tag: 'ash_arcana:class_necromancer',
    label: '猩红死灵师',
    line: '命中汲取生命；高阶神器与二觉会造成额外凋零伤害。'
  }
]

// 本命神器专属提示（按物品 ID 精确匹配）
const ASH_V3_ARTIFACT_TIPS = {
  'kubejs:vanguard_vowblade_t1': '一阶本命神器 · 推荐誓约重骑持握',
  'kubejs:vanguard_bulwark_greatsword_t2': '二阶本命神器 · 持有即永久解锁誓约重骑二觉',
  'kubejs:vanguard_sky_verdict_t3': '三阶本命神器 · 右键释放苍穹战吼（范围击退与护盾）',
  'kubejs:arcanist_starlight_staff_t1': '一阶本命神器 · 推荐星辉学者持握',
  'kubejs:arcanist_astral_wand_t2': '二阶本命神器 · 持有即永久解锁星辉学者二觉',
  'kubejs:arcanist_myriad_staff_t3': '三阶本命神器 · 星海法术共鸣达到极致',
  'kubejs:spellsword_gale_katana_t1': '一阶本命神器 · 推荐雷鸣剑圣持握',
  'kubejs:spellsword_violet_tachi_t2': '二阶本命神器 · 持有即永久解锁雷鸣剑圣二觉',
  'kubejs:spellsword_heaven_tachi_t3': '三阶本命神器 · 二觉后每两击降下天殛雷霆',
  'kubejs:paladin_dawn_longsword_t1': '一阶本命神器 · 推荐圣殿行者持握',
  'kubejs:paladin_seraph_sword_t2': '二阶本命神器 · 持有即永久解锁圣殿行者二觉',
  'kubejs:paladin_daybreak_greatsword_t3': '三阶本命神器 · 右键释放破晓团队治疗与圣盾',
  'kubejs:assassin_nightdagger_t1': '一阶本命神器 · 推荐暗影刺客持握',
  'kubejs:assassin_ghost_twinblade_t2': '二阶本命神器 · 持有即永久解锁暗影刺客二觉',
  'kubejs:assassin_eternal_voidblade_t3': '三阶本命神器 · 破影暴击与流血达到极致',
  'kubejs:necromancer_crimson_scimitar_t1': '一阶本命神器 · 推荐猩红死灵师持握',
  'kubejs:necromancer_bloodreaper_scythe_t2': '二阶本命神器 · 持有即永久解锁猩红死灵师二觉',
  'kubejs:necromancer_abyssal_scythe_t3': '三阶本命神器 · 吸血与凋零进一步强化'
}

ItemEvents.tooltip(event => {
  event.addAdvancedToAll((item, advanced, text) => {
    if (!item || item.empty) return

    for (let i = 0; i < ASH_V3_TOOLTIP_CLASSES.length; i++) {
      let entry = ASH_V3_TOOLTIP_CLASSES[i]
      if (item.hasTag(entry.tag)) {
        text.add(Text.gold('✦ [职业专精共鸣 · ' + entry.label + '] ✦'))
        text.add(Text.gray(entry.line))
      }
    }

    let itemId = String(item.id)
    if (ASH_V3_ARTIFACT_TIPS[itemId]) {
      text.add(Text.gold('✦ ' + ASH_V3_ARTIFACT_TIPS[itemId] + ' ✦'))
      text.add(Text.darkGray('本命神器仅在对应职业手中激活完整特效与职业专精共鸣。'))
    }
  })
})
