// 《灰烬与奥术》v2.0 角色选择弹窗与角色面板专属立绘展示卡
// 覆盖入口：1. 右键使用【宿命觉醒圣印】弹窗  2. 使用【转职圣球】弹窗  3. 按 [O] 查看当前角色面板

const PORTRAIT_THEMES = {
  vanguard: {
    tex: new ResourceLocation('kubejs', 'textures/gui/portraits/vanguard.png'),
    accent: 0xFFE8BC62 | 0,
    dim: 0xFF6E5322 | 0
  },
  arcanist: {
    tex: new ResourceLocation('kubejs', 'textures/gui/portraits/arcanist.png'),
    accent: 0xFF76BAFF | 0,
    dim: 0xFF2B4D78 | 0
  },
  spellsword: {
    tex: new ResourceLocation('kubejs', 'textures/gui/portraits/spellsword.png'),
    accent: 0xFF56E2F5 | 0,
    dim: 0xFF1F6270 | 0
  },
  paladin: {
    tex: new ResourceLocation('kubejs', 'textures/gui/portraits/paladin.png'),
    accent: 0xFFFAD670 | 0,
    dim: 0xFF7A6124 | 0
  },
  assassin: {
    tex: new ResourceLocation('kubejs', 'textures/gui/portraits/assassin.png'),
    accent: 0xFFBC80FF | 0,
    dim: 0xFF4C2C75 | 0
  },
  necromancer: {
    tex: new ResourceLocation('kubejs', 'textures/gui/portraits/necromancer.png'),
    accent: 0xFFEE5868 | 0,
    dim: 0xFF6E1F2A | 0
  }
}

const COLOR_SHADOW = 0x88000000 | 0
const COLOR_OUTER_DARK = 0xFF0A090E | 0
const COLOR_INNER_MATTE = 0xFF13111A | 0
const COLOR_WHITE = -1 // 0xFFFFFFFF（有符号 32 位整型，保证纹理 100% 不透明原色渲染）

let cachedOriginHolder = null
let cachedPortraitClassId = null

function resolvePortraitClassId(holder) {
  if (!holder) return null
  if (holder === cachedOriginHolder) return cachedPortraitClassId

  cachedOriginHolder = holder
  cachedPortraitClassId = null

  let raw = String(holder)
  let match = /ash_arcana:(vanguard|arcanist|spellsword|paladin|assassin|necromancer)/.exec(raw)
  if (match && match[1]) {
    cachedPortraitClassId = match[1]
  }
  return cachedPortraitClassId
}

ClientEvents.paintScreen(event => {
  if (!event.inventory || !event.screen) return

  let screenClassName = event.screen.getClass().getName()
  if (!screenClassName.startsWith('io.github.apace100.origins.screen.')) return
  if (typeof event.screen.getCurrentOrigin !== 'function') return

  let classId = resolvePortraitClassId(event.screen.getCurrentOrigin())
  if (!classId) return

  let theme = PORTRAIT_THEMES[classId]
  if (!theme) return

  let sw = event.width
  let sh = event.height
  // Origins 主面板固定为居中 176x182；选角界面左侧 [guiLeft - 40, guiLeft - 20] 为 '<' 翻页按钮
  let guiLeft = Math.floor((sw - 176) / 2)
  let isChooseScreen = screenClassName.endsWith('ChooseOriginScreen')
  let rightLimit = isChooseScreen ? (guiLeft - 46) : (guiLeft - 12)
  let availW = rightLimit - 6
  if (availW < 56) return

  // 内幅严格保持 2:3 立绘比例；常规窗口下 innerW=116, innerH=174，加上 8px 边框后总高 182px 与右侧主面板严丝合缝对齐
  let maxInnerH = Math.min(174, sh - 20)
  let innerW = Math.min(116, availW - 8, Math.floor((maxInnerH * 2) / 3))
  if (innerW < 48) return
  let innerH = Math.round(innerW * 1.5)

  let cardW = innerW + 8
  let cardH = innerH + 8
  let cardX = rightLimit - cardW
  let cardY = Math.floor((sh - cardH) / 2)
  let imgX = cardX + 4
  let imgY = cardY + 4

  // 1. 绘制投影、双层暗金/流派色镶边与四角菱扣
  event.setPositionColorShader()
  event.blend(true)
  event.beginQuads(false)

  // 背部投影
  event.rectangle(cardX + 3, cardY + 3, cardW, cardH, 48, COLOR_SHADOW)
  // 最外层黑曜描边
  event.rectangle(cardX, cardY, cardW, cardH, 49, COLOR_OUTER_DARK)
  // 角色流派亮色外框 (1px)
  event.rectangle(cardX + 1, cardY + 1, cardW - 2, cardH - 2, 50, theme.accent)
  // 暗色金属过渡层 (1px)
  event.rectangle(cardX + 2, cardY + 2, cardW - 4, cardH - 4, 51, theme.dim)
  // 内衬深色底槽 (1px)
  event.rectangle(cardX + 3, cardY + 3, cardW - 6, cardH - 6, 52, COLOR_INNER_MATTE)

  // 四角装饰金属角标 (3x3)
  event.rectangle(cardX, cardY, 3, 3, 54, theme.accent)
  event.rectangle(cardX + cardW - 3, cardY, 3, 3, 54, theme.accent)
  event.rectangle(cardX, cardY + cardH - 3, 3, 3, 54, theme.accent)
  event.rectangle(cardX + cardW - 3, cardY + cardH - 3, 3, 3, 54, theme.accent)

  event.end()

  // 2. 绘制 256x384 角色专属立绘贴图
  event.setPositionColorTextureShader()
  event.setShaderTexture(theme.tex)
  event.blend(true)
  event.beginQuads(true)
  event.rectangle(imgX, imgY, innerW, innerH, 53, COLOR_WHITE, 0.0, 0.0, 1.0, 1.0)
  event.end()

  event.resetShaderColor()
})
