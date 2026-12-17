// 旧版的火把和十六章测试版的传送卷轴曾共用奖励 ID。只迁移可识别的个人领取记录。
PlayerEvents.loggedIn(event => {
  const server = event.server
  const uuid = event.player.uuid
  // 等待 FTB Teams 完成登录初始化，延迟后按 UUID 重新获取在线玩家。
  server.scheduleInTicks(1, () => {
    const player = server.getPlayer(uuid)
    if (!player) return
    ashV3MigrateScrollReward(player)
  })
})

function ashV3MigrateScrollReward(player) {
  const data = player.persistentData
  const marker = 'ash_v3_scroll_reward_team'
  try {
    const TeamData = Java.loadClass('dev.ftb.mods.ftbquests.quest.TeamData')
    const team = TeamData.get(player)
    if (!team) return
    const teamId = String(team.getTeamId())
    if (String(data.getString(marker)) === teamId) return

    const file = team.getFile()
    // 新编号低位为零，可无损通过 Rhino 的数值边界。旧编号始终以字符串查询。
    const scroll = file.getReward(file.getID('5C00000000000000'))
    if (!scroll) return
    if (!team.isRewardClaimed(player.uuid, scroll)) {
      const snapshot = team.serializeNBT()
      const key = String(player.uuid).replace(/-/g, '') + ':5100000000000005'
      const claimed = Number(snapshot.getCompound('claimed_rewards').getLong(key))
      const completed = snapshot.getCompound('completed')
      const awakening = Number(completed.getLong('300000000000001D'))
      const prologue = Number(completed.getLong('300000000000001C'))
      // 旧版先完成 1C 再解锁 1D，十六章版顺序相反。无法区分时保留补领资格。
      if (awakening > 0 && claimed >= awakening && (prologue === 0 || awakening < prologue)) {
        if (!team.markRewardAsClaimed(player.uuid, scroll, claimed)) return
      }
    }
    data.putString(marker, teamId)
  } catch (error) {
    console.warn('[Ash & Arcana] 传送卷轴领取记录未能迁移，将在下次登录重试。' + error)
  }
}
