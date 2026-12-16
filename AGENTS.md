# AI 协作入口（《灰烬与奥术 Ash & Arcana》整合包）

## 必读入口

在分析需求、排查问题或修改任何文件之前，**必须先阅读根目录的 `项目规划书.md`**（本项目唯一事实来源），并在涉及模组清单时对照 `modlist.lock.json`。

## 强制协作流程（未获用户明确同意，不得改动代码与配置）

1. **A 类变更（需求变动 / 系统新增 / 数值大改 / 版本迭代）**：
   - 先更新 `项目规划书.md` 明确目标与边界 → 等用户确认 → 再输出实施方案（涉及文件、风险、验收项）→ 用户同意后再实施，完成后回写规划书台账。
2. **B 类变更（纯底层实现级 BUG，不改变原设计）**：
   - 先定位根因与影响边界 → 在 `项目规划书.md` 登记 BUG 台账与技术避坑清单并提出修复方案 → 用户同意后再修改代码，完成后闭环台账。

## 核心工程红线

- **KubeJS 1.20.1 / Rhino**：
  - `Entity.tickCount` 被重映射为 `age`，**必须使用 `player.age`**，严禁使用 `player.tickCount`。
  - 避免 ES2020 `?.`、`??` 及 `for-of` 解构；检测随身物品须同时检查主背包与副手。
  - 玩家死亡会清空原版 `player.tags`，持久状态必须写入 `player.persistentData` 并与 `IOriginContainer` 对齐。
- **脚本与打包复用**：
  - 模组下载统一走 `modlist.lock.json` + `node scripts/download_all_mods.mjs`。
  - 离线包构建统一走 `node scripts/build_full_zip.mjs`（ZIP 根目录第一层必须直见 `manifest.json` 和 `overrides/`）。
- **Git 与未追踪文件**：
  - 主推送远端固定为 **`github`**（`git push github main`），不要向有 500 MB 限制的旧 `origin`（Gitee）推送大文件。
  - 未经用户同意，不删除或提交未追踪的本地参考文档。
- **交付必报**：
  - 每次修改交付时必须说明：改动文件、复用内容、已验证项、跳过项与剩余风险。
