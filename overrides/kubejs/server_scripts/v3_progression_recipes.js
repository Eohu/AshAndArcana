// 《灰烬与奥术》v3.0 新维度进入路线的保底配方
// 监守者仍可掉落 Heart of the Deep；下面这条配方让不想击杀监守者的玩家
// 也能用远古城市中可获得的回响碎片与幽匿方块进入彼岸，避免任何软锁。
ServerEvents.recipes(event => {
  event.shaped('deeperdarker:heart_of_the_deep', [
    'ESE',
    'SAS',
    'ESE'
  ], {
    E: 'minecraft:echo_shard',
    S: 'minecraft:sculk',
    A: 'minecraft:amethyst_shard'
  }).id('ash_arcana:heart_of_the_deep_fallback')
})
